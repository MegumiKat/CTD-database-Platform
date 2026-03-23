#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: config.py
@time: 2024/12/31 13:57
"""

from pydantic import SecretStr
from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    PROJECT_VERSION: str = "1.0.0"
    SERVER_IP: str = "localhost"
    SERVER_PORT: int = 8001
    SECRET_KEY: SecretStr = SecretStr("")
    POSTGRESQL_USERNAME: str = ""
    POSTGRESQL_PASSWORD: SecretStr = SecretStr("")
    POSTGRESQL_HOST: str = ""
    POSTGRESQL_DB: str = ""
    REPORTS_PATH: str = ""
    SECRETS_DIR: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._load_secrets_if_missing()

    def _load_secrets_if_missing(self, secrets_dir: str = None):
        # 如果 .env 中没有 SECRET_KEY 或 MYSQL_PASSWORD，尝试从 Secrets 读取
        secrets_dir = self.SECRETS_DIR
        if (
            not self.SECRET_KEY.get_secret_value()
            or not self.POSTGRESQL_PASSWORD.get_secret_value()
        ):
            secrets = {}
            for secret_file in Path(secrets_dir).iterdir():
                if secret_file.is_file():
                    secrets[secret_file.name] = secret_file.read_text().strip()

            # 如果 Secrets 中有对应的值，则覆盖 .env 中的值
            if not self.SECRET_KEY.get_secret_value():
                self.SECRET_KEY = SecretStr(secrets.get("secret_key.txt", ""))
            if not self.POSTGRESQL_PASSWORD.get_secret_value():
                self.POSTGRESQL_PASSWORD = SecretStr(secrets.get("db_password.txt", ""))
