#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: directory_service.py
@time: 2024/12/31 14:16
"""

import os
import shutil
from fastapi.exceptions import HTTPException

from app.schemas.report import FileNode
from app.core.config import Settings

settings = Settings(_env_file=".env", _env_file_encoding="utf-8")

REPORTS_PATH = settings.REPORTS_PATH


def get_tree(path, prefix=""):
    tree = []
    for index, item in enumerate(os.listdir(path)):
        item_path = os.path.join(path, item)
        key = f"{prefix}-{index}" if prefix else str(index)
        if os.path.isdir(item_path):
            tree.append(
                FileNode(title=item, key=key, children=get_tree(item_path, key))
            )
        else:
            tree.append(FileNode(title=item, key=key, isLeaf=True))
    return tree


def get_file_path_by_key(base_path: str, key: str, allow_directory: bool = False):
    parts = key.split("-")
    path = base_path
    for part in parts:
        items = sorted(os.listdir(path))  # Ensure consistent ordering
        if int(part) < len(items):
            path = os.path.join(path, items[int(part)])
        else:
            raise HTTPException(status_code=404, detail="Invalid key")
    if os.path.isdir(path):
        if not allow_directory:
            raise HTTPException(
                status_code=404, detail="Invalid key: points to a directory"
            )
    else:
        if allow_directory:
            raise HTTPException(status_code=404, detail="Invalid key: points to a file")
    return os.path.normpath(path)


def create_directory(directory_name):
    # create directory and subdirectory named TOC, IC, ICP-MSMS
    if not os.path.exists(REPORTS_PATH + f"/{directory_name}"):
        os.makedirs(REPORTS_PATH + f"/{directory_name}")
        os.makedirs(REPORTS_PATH + f"/{directory_name}/TOC")
        os.makedirs(REPORTS_PATH + f"/{directory_name}/IC")
        os.makedirs(REPORTS_PATH + f"/{directory_name}/ICP-MSMS")
    else:
        raise HTTPException(status_code=400, detail="Directory already exists.")


def remove_directory(directory_name):
    dir_path = REPORTS_PATH + f"/{directory_name}"
    if os.path.exists(dir_path):
        shutil.rmtree(dir_path)
    else:
        raise HTTPException(status_code=404, detail="Directory not found.")


async def upload_file_to_directory(file_path, file):
    save_path = os.path.join(file_path, file.filename)
    with open(save_path, "wb") as f:
        content = await file.read()
        f.write(content)


def delete_file_from_directory(file_path):
    if os.path.exists(file_path):
        os.remove(file_path)
    else:
        raise HTTPException(status_code=404, detail="File not found.")
