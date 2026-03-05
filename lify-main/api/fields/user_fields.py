from flask_restful import fields  # type: ignore

from libs.helper import AvatarUrlField, TimestampField

user_with_role_fields = {
    "id": fields.String,
    "name": fields.String,
    "username": fields.String,
    "avatar": fields.String,
    "avatar_url": AvatarUrlField,
    "email": fields.String,
    "last_login_at": TimestampField,
    "last_active_at": TimestampField,
    "created_at": TimestampField,
    "role": fields.String,
    "status": fields.String,
}

user_list_by_page_response = {
    "items": fields.List(fields.Nested(user_with_role_fields)),
    "total": fields.Integer,
    "page": fields.Integer,
    "per_page": fields.Integer,
    "total_pages": fields.Integer
}

tenants_fields = {
    "id": fields.String,
    "name": fields.String,
    "status": fields.String,
    "created_at": TimestampField,
    "plan": fields.String,
    "current": fields.Boolean,
    "role": fields.String
}

user_tenants_response = {
    "workspaces": fields.List(fields.Nested(tenants_fields))
}
