#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: user.py
@time: 2024/12/31 14:06
"""

from sqlalchemy.orm import Session

import app.models.user as models
import app.schemas.user as schemas
from app.core.security import get_password_hash


def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        hashed_password=hashed_password,
        user_group=user.user_group,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def get_user(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()


def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()


def delete_user(db: Session, username: str):
    db_user = db.query(models.User).filter(models.User.username == username).first()
    db.delete(db_user)
    db.commit()
    return db_user
