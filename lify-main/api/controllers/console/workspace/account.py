import datetime
from io import StringIO

import pandas as pd
import pytz
from flask import request
from flask_login import current_user  # type: ignore
from flask_restful import Resource, fields, marshal_with, reqparse  # type: ignore

from configs import dify_config
from constants.languages import supported_language
from controllers.console import api
from controllers.console.workspace.error import (
    AccountAlreadyInitedError,
    CreateAccountError,
    CurrentPasswordIncorrectError,
    InvalidAccountDeletionCodeError,
    InvalidInvitationCodeError,
    RepeatPasswordNotMatchError,
)
from controllers.console.wraps import account_initialization_required, enterprise_license_required, setup_required
from extensions.ext_database import db
from fields.member_fields import account_fields
from libs.helper import TimestampField, timezone
from libs.login import login_required
from models import Account, AccountIntegrate, InvitationCode
from services.account_service import AccountService, RegisterService, TenantService
from services.billing_service import BillingService
from services.errors.account import CurrentPasswordIncorrectError as ServiceCurrentPasswordIncorrectError


class AccountInitApi(Resource):
    @setup_required
    @login_required
    def post(self):
        account = current_user

        if account.status == "active":
            raise AccountAlreadyInitedError()

        parser = reqparse.RequestParser()

        if dify_config.EDITION == "CLOUD":
            parser.add_argument("invitation_code", type=str, location="json")

        parser.add_argument("interface_language", type=supported_language, required=True, location="json")
        parser.add_argument("timezone", type=timezone, required=True, location="json")
        args = parser.parse_args()

        if dify_config.EDITION == "CLOUD":
            if not args["invitation_code"]:
                raise ValueError("invitation_code is required")

            # check invitation code
            invitation_code = (
                db.session.query(InvitationCode)
                .filter(
                    InvitationCode.code == args["invitation_code"],
                    InvitationCode.status == "unused",
                )
                .first()
            )

            if not invitation_code:
                raise InvalidInvitationCodeError()

            invitation_code.status = "used"
            invitation_code.used_at = datetime.datetime.now(datetime.UTC).replace(tzinfo=None)
            invitation_code.used_by_tenant_id = account.current_tenant_id
            invitation_code.used_by_account_id = account.id

        account.interface_language = args["interface_language"]
        account.timezone = args["timezone"]
        account.interface_theme = "light"
        account.status = "active"
        account.initialized_at = datetime.datetime.now(datetime.UTC).replace(tzinfo=None)
        db.session.commit()

        return {"result": "success"}


class AccountProfileApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    @enterprise_license_required
    def get(self):
        return current_user


class AccountNameApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("name", type=str, required=True, location="json")
        parser.add_argument("username", type=str, required=True, location="json")
        parser.add_argument("email", type=str, required=True, location="json")

        args = parser.parse_args()
        if args["email"] == "" or args["username"] == "" or args["name"] == "":
            raise CreateAccountError()
        
        # Validate account name length
        if len(args["name"]) < 3 or len(args["name"]) > 30:
            raise ValueError("昵称必须在3到30个字符之间")
        
        if current_user.username != args["username"]:
            dbAccount = db.session.query(Account).filter_by(username=args["username"]).first()
            if dbAccount:
                from controllers.console.error import AccountExist
                raise AccountExist

        if current_user.email != args["email"]:
            dbAccount = db.session.query(Account).filter_by(email=args["email"]).first()
            if dbAccount:
                from controllers.console.error import AccountExist
                raise AccountExist


        updated_account = AccountService.update_account(current_user, name=args["name"], email=args["email"], username=args["username"])

        return updated_account


class AccountAvatarApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("avatar", type=str, required=True, location="json")
        args = parser.parse_args()

        updated_account = AccountService.update_account(current_user, avatar=args["avatar"])

        return updated_account


class AccountInterfaceLanguageApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("interface_language", type=supported_language, required=True, location="json")
        args = parser.parse_args()

        updated_account = AccountService.update_account(current_user, interface_language=args["interface_language"])

        return updated_account


class AccountInterfaceThemeApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("interface_theme", type=str, choices=["light", "dark"], required=True, location="json")
        args = parser.parse_args()

        updated_account = AccountService.update_account(current_user, interface_theme=args["interface_theme"])

        return updated_account


class AccountTimezoneApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("timezone", type=str, required=True, location="json")
        args = parser.parse_args()

        # Validate timezone string, e.g. America/New_York, Asia/Shanghai
        if args["timezone"] not in pytz.all_timezones:
            raise ValueError("Invalid timezone string.")

        updated_account = AccountService.update_account(current_user, timezone=args["timezone"])

        return updated_account


class AccountPasswordApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(account_fields)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("password", type=str, required=False, location="json")
        parser.add_argument("new_password", type=str, required=True, location="json")
        parser.add_argument("repeat_new_password", type=str, required=True, location="json")
        args = parser.parse_args()

        if args["new_password"] != args["repeat_new_password"]:
            raise RepeatPasswordNotMatchError()

        try:
            AccountService.update_account_password(current_user, args["password"], args["new_password"])
        except ServiceCurrentPasswordIncorrectError:
            raise CurrentPasswordIncorrectError()

        return {"result": "success"}

class AccountCreateApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("email", type=str, required=False, location="json")
        parser.add_argument("username", type=str, required=True, location="json")
        parser.add_argument("name", type=str, required=True, location="json")
        parser.add_argument("password", type=str, required=True, location="json")
        parser.add_argument("role", type=str, required=True, location="json")
        parser.add_argument("tenant_id", type=str, required=False,  default="", location="json")

        args = parser.parse_args()
        if args["email"] == "" or args["username"] == "" or args["name"] == "" or args["password"] == "":
            raise CreateAccountError()

        try:
            account = RegisterService.register(email=args["email"],
                                     name=args["name"],
                                     password=args["password"],
                                     username=args["username"],
                                     create_workspace_required=False)
            if args["tenant_id"]:
                tenant = TenantService.get_tenant_by_id(args["tenant_id"])
                if not tenant:
                    return {"result": "fail"}
            else:
                tenant = current_user.current_tenant
            TenantService.create_tenant_member(tenant, account, args["role"])
            TenantService.switch_tenant(account, tenant.id)

        except:
            raise CreateAccountError()
        
        return {"result": "success"}


class AccountIntegrateApi(Resource):
    integrate_fields = {
        "provider": fields.String,
        "created_at": TimestampField,
        "is_bound": fields.Boolean,
        "link": fields.String,
    }

    integrate_list_fields = {
        "data": fields.List(fields.Nested(integrate_fields)),
    }

    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(integrate_list_fields)
    def get(self):
        account = current_user

        account_integrates = db.session.query(AccountIntegrate).filter(AccountIntegrate.account_id == account.id).all()

        base_url = request.url_root.rstrip("/")
        oauth_base_path = "/console/api/oauth/login"
        providers = ["github", "google"]

        integrate_data = []
        for provider in providers:
            existing_integrate = next((ai for ai in account_integrates if ai.provider == provider), None)
            if existing_integrate:
                integrate_data.append(
                    {
                        "id": existing_integrate.id,
                        "provider": provider,
                        "created_at": existing_integrate.created_at,
                        "is_bound": True,
                        "link": None,
                    }
                )
            else:
                integrate_data.append(
                    {
                        "id": None,
                        "provider": provider,
                        "created_at": None,
                        "is_bound": False,
                        "link": f"{base_url}{oauth_base_path}/{provider}",
                    }
                )

        return {"data": integrate_data}


class AccountDeleteVerifyApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def get(self):
        account = current_user

        token, code = AccountService.generate_account_deletion_verification_code(account)
        AccountService.send_account_deletion_verification_email(account, code)

        return {"result": "success", "data": token}


class AccountDeleteApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        account = current_user

        parser = reqparse.RequestParser()
        parser.add_argument("token", type=str, required=True, location="json")
        parser.add_argument("code", type=str, required=True, location="json")
        args = parser.parse_args()

        if not AccountService.verify_account_deletion_code(args["token"], args["code"]):
            raise InvalidAccountDeletionCodeError()

        AccountService.delete_account(account)

        return {"result": "success"}


class AccountDeleteUpdateFeedbackApi(Resource):
    @setup_required
    def post(self):
        account = current_user

        parser = reqparse.RequestParser()
        parser.add_argument("email", type=str, required=True, location="json")
        parser.add_argument("feedback", type=str, required=True, location="json")
        args = parser.parse_args()

        BillingService.update_account_deletion_feedback(args["email"], args["feedback"])

        return {"result": "success"}

class AccountBatchCreateApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        """
        批量创建用户API（通过文件导入）
        支持CSV/Excel文件，包含字段：email,username,name,password,role,tenant_id(可选)
        """
        # 检查文件是否存在
        if 'file' not in request.files:
            return {"result": "fail", "message": "未上传文件"}, 400
        
        file = request.files['file']
        
        # 验证文件类型
        if not allowed_file(file.filename):
            return {"result": "fail", "message": "仅支持CSV或Excel文件"}, 400
        
        try:
            # 读取文件内容
            if file.filename.endswith('.csv'):
                df = pd.read_csv(StringIO(file.read().decode('utf-8')))
            else:  # Excel文件
                df = pd.read_excel(file)
            
            # 检查必要字段
            required_columns = ['username', 'name', 'password', 'role']
            if not all(col in df.columns for col in required_columns):
                missing = [col for col in required_columns if col not in df.columns]
                return {"result": "fail", "message": f"缺少必要字段: {missing}"}, 400
            
            # 处理空值
            df.fillna('', inplace=True)
            
            results = []
            success_count = 0
            
            # 遍历每一行创建用户
            for _, row in df.iterrows():
                try:
                    # 准备参数
                    user_data = {
                        "email": row.get('email', ''),
                        "username": row['username'],
                        "name": row['name'],
                        "password": row['password'],
                        "role": row['role'],
                        "tenant_id": row.get('tenant_id', '').strip()
                    }
                    
                    # 调用原有创建逻辑
                    account = RegisterService.register(
                        email=user_data["email"],
                        name=user_data["name"],
                        username=user_data["username"],
                        password=user_data["password"],
                        create_workspace_required=False
                    )
                    
                    # 处理租户关联
                    tenant_id = user_data["tenant_id"]
                    tenant = TenantService.get_tenant_by_id(tenant_id) if tenant_id else current_user.current_tenant
                    
                    if not tenant:
                        results.append({"username": user_data["username"], "status": "fail", "message": "租户不存在"})
                        continue
                        
                    TenantService.create_tenant_member(tenant, account, user_data["role"])
                    TenantService.switch_tenant(account, tenant.id)
                    
                    success_count += 1
                    results.append({"username": user_data["username"], "status": "success"})
                    
                except Exception as e:
                    results.append({
                        "username": user_data.get("username", ""), 
                        "status": "fail", 
                        "message": str(e)
                    })
            
            return {
                "result": "success",
                "total": len(df),
                "success": success_count,
                "failed": len(df) - success_count,
                "details": results
            }, 201
            
        except Exception as e:
            return {"result": "fail", "message": f"文件处理错误: {str(e)}"}, 500

def allowed_file(filename):
    """检查文件扩展名是否合法"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in {'csv', 'xlsx', 'xls'}

# Register API resources
api.add_resource(AccountInitApi, "/account/init")
api.add_resource(AccountProfileApi, "/account/profile")
api.add_resource(AccountNameApi, "/account/name")
api.add_resource(AccountAvatarApi, "/account/avatar")
api.add_resource(AccountInterfaceLanguageApi, "/account/interface-language")
api.add_resource(AccountInterfaceThemeApi, "/account/interface-theme")
api.add_resource(AccountTimezoneApi, "/account/timezone")
api.add_resource(AccountPasswordApi, "/account/password")
api.add_resource(AccountIntegrateApi, "/account/integrates")
api.add_resource(AccountDeleteVerifyApi, "/account/delete/verify")
api.add_resource(AccountDeleteApi, "/account/delete")
api.add_resource(AccountDeleteUpdateFeedbackApi, "/account/delete/feedback")
api.add_resource(AccountCreateApi, "/account/create")
api.add_resource(AccountBatchCreateApi, "/account/create/batch")

# api.add_resource(AccountEmailApi, '/account/email')
# api.add_resource(AccountEmailVerifyApi, '/account/email-verify')
