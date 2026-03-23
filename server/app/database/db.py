#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: db.py
@time: 2024/12/4 13:10
"""

from urllib.parse import quote_plus
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from app.core.config import Settings

settings = Settings(_env_file=".env", _env_file_encoding="utf-8")

# MySQL database
# SQLALCHEMY_DATABASE_URL = f"mysql+pymysql://{settings.MYSQL_USERNAME}:{quote_plus(settings.MYSQL_PASSWORD.get_secret_value())}@{settings.MYSQL_HOST}:3306/ctd_database"

# PostgreSQL database
SQLALCHEMY_DATABASE_URL = f"postgresql://{settings.POSTGRESQL_USERNAME}:{quote_plus(settings.POSTGRESQL_PASSWORD.get_secret_value())}@{settings.POSTGRESQL_HOST}:5432/{settings.POSTGRESQL_DB}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=1800,
    # connect_args={"check_same_thread": False}  this is for sqlite
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
