#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: user.py
@time: 2024/12/31 14:05
"""

from sqlalchemy import Column, Integer, String, Text

from app.database.db import Base


class User(Base):
    __tablename__ = "user_profiles"

    user_id = Column(Integer, primary_key=True, nullable=False, autoincrement=True)
    username = Column(String(45), unique=True, nullable=False)
    hashed_password = Column(Text, nullable=False)
    user_group = Column(String(45), nullable=False)
