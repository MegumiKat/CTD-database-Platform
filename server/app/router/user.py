#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: user.py
@time: 2024/12/31 14:08
"""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.security import create_access_token
from app.database.crud.user import (
    create_user,
    get_user,
    get_user_by_username,
    delete_user,
)
from app.database.db import get_db
from app.schemas.token import Token
from app.schemas.user import UserCreate, User, UserDelete
from app.services.auth_service import authenticate_user, get_current_user

router = APIRouter()


@router.get(
    path="/all_users_info",
    dependencies=[Depends(get_current_user)],
    description="Retrieve information for all users",
)
async def get_all_users_info(db: Session = Depends(get_db)):
    users = get_user(db)
    users_info = [
        {
            "username": user.username,
            "hashed_password": user.hashed_password,
            "user_group": user.user_group,
        }
        for user in users
    ]
    return users_info


@router.post(
    path="/register",
    response_model=User,
    dependencies=[Depends(get_current_user)],
    description="Register a new user",
)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    # check if user already exists
    if get_user_by_username(db, user.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists"
        )
    db_user = create_user(db, user)
    return User(
        username=db_user.username,
        hashed_password=db_user.hashed_password,
        user_group=db_user.user_group,
    )


@router.post(path="/login", response_model=Token, description="Login to the system")
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)
):
    try:
        user = authenticate_user(db, form_data.username, form_data.password)
    except ValueError as error:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"{error}")
    else:
        access_token = create_access_token(data={"sub": user.username})
        return Token(
            access_token=access_token, token_type="bearer", user_group=user.user_group
        )


@router.delete(
    path="/delete_user/{username}",
    response_model=UserDelete,
    description="Delete a user",
)
async def delete_user_by_username(username: str, db: Session = Depends(get_db)):
    if not get_user_by_username(db, username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="User not found"
        )
    db_user = delete_user(db, username)
    return UserDelete(
        username=db_user.username,
        user_group=db_user.user_group,
    )
