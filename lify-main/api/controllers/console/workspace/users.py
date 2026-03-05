
from flask_restful import Resource, marshal_with, reqparse  # type: ignore

from controllers.console import api
from controllers.console.workspace.error import (
    CurrentPasswordIncorrectError,
    RepeatPasswordNotMatchError,
)
from controllers.console.wraps import (
    account_initialization_required,
    setup_required,
)
from fields.user_fields import user_list_by_page_response, user_tenants_response
from libs.login import login_required
from services.account_service import AccountService


class UserListByPageApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(user_list_by_page_response)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("page", type=int, required=False, default=1, location="json")
        parser.add_argument("per_page", type=int, required=False, default=10, location="json")
        parser.add_argument("tenant_id", type=str, required=False, default="", location="json")
        parser.add_argument("keyword", type=str, required=False, default="", location="json")

        args = parser.parse_args()

        users_response = AccountService.get_user_list(page=args["page"], per_page=args["per_page"], tenant_id=args["tenant_id"], keyword=args["keyword"])
        return users_response, 200

class UserDeleteByIdApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("id", type=str, required=True, default="", location="json")

        args = parser.parse_args()

        if AccountService.delete_account_by_id(args["id"]):
            return {"result": "success"}, 200
        
        else:
            return {"result": "fail"}, 200

class UserUpdateApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("id", type=str, required=True, default="", location="json")
        parser.add_argument("email", type=str, required=False, location="json")
        parser.add_argument("username", type=str, required=True, location="json")
        parser.add_argument("name", type=str, required=True, location="json")

        args = parser.parse_args()
        account = AccountService.get_account_by_id(args["id"])
        if not account:
            return {"result": "fail"}, 200
        
        try:
            AccountService.update_account(account, email=args["email"], username=args["username"], name=args["name"])
        except Exception as e:
            print(e)
            return {"result": "fail"}, 200
        
        return {"result": "success"}, 200

class UserPasswordApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("id", type=str, required=True, default="", location="json")
        parser.add_argument("new_password", type=str, required=True, location="json")
        parser.add_argument("repeat_new_password", type=str, required=True, location="json")
        args = parser.parse_args()

        account = AccountService.get_account_by_id(args["id"])
        if not account:
            return {"result": "fail"}, 200
        
        if args["new_password"] != args["repeat_new_password"]:
            raise RepeatPasswordNotMatchError()

        try:
            AccountService.update_user_password(account, args["new_password"])
        except Exception:
            raise CurrentPasswordIncorrectError()

        return {"result": "success"}
       
class UserTenantApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    @marshal_with(user_tenants_response)
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("id", type=str, required=True, default="", location="json")
        args = parser.parse_args()

        tenants = AccountService.get_tenant_by_user_id(id=args["id"])
        return {"workspaces": tenants}, 200

class UserTenantAddApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("account_id", type=str, required=True, default="", location="json")
        parser.add_argument("tenant_id", type=str, required=True, default="", location="json")
        parser.add_argument("role", type=str, required=True, default="normal", location="json")
        args = parser.parse_args()

        AccountService.add_tenant(tenant_id=args["tenant_id"], account_id=args["account_id"], role=args["role"])
        return {"result": "success"}, 200
    
class UserTenantDeleteApi(Resource):
    @setup_required
    @login_required
    @account_initialization_required
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument("account_id", type=str, required=True, default="", location="json")
        parser.add_argument("tenant_id", type=str, required=True, default="", location="json")
        args = parser.parse_args()

        if AccountService.delete_tenant(tenant_id=args["tenant_id"], account_id=args["account_id"]):
            return {"result": "success"}, 200
        else:
            return {"result": "fail"}, 200


api.add_resource(UserListByPageApi, "/user/list")
api.add_resource(UserDeleteByIdApi, "/user/delete")
api.add_resource(UserUpdateApi, "/user/update")
api.add_resource(UserPasswordApi, "/user/password")
api.add_resource(UserTenantApi, "/user/tenants")
api.add_resource(UserTenantAddApi, "/user/tenant/add")
api.add_resource(UserTenantDeleteApi, "/user/tenant/delete")