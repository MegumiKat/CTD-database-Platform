#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: user.py
@time: 2024/12/31 14:05
"""


from pydantic import BaseModel


class UserBase(BaseModel):
    username: str


class UserCreate(UserBase):
    password: str
    user_group: str


class UserDelete(UserBase):
    user_group: str


class User(UserBase):
    hashed_password: str
    user_group: str

    class Config:
        from_attributes = True
