#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: report.py
@time: 2024/12/31 14:17
"""

import os
from fastapi import APIRouter, Depends, UploadFile, HTTPException, status
from fastapi.responses import FileResponse
import mimetypes
from typing import List

from app.services.auth_service import get_current_user
from app.services.directory_service import (
    get_tree,
    get_file_path_by_key,
    REPORTS_PATH,
    upload_file_to_directory,
    delete_file_from_directory,
)
from app.schemas.report import FileNode

router = APIRouter()


@router.get(
    "/get_directory_tree",
    response_model=List[FileNode],
    dependencies=[Depends(get_current_user)],
    description="Get directory tree for reports",
)
def get_directory_tree():
    try:
        tree_data = get_tree(REPORTS_PATH)
        return tree_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    path="/download_file/{key}",
    dependencies=[Depends(get_current_user)],
    description="Download file by key",
)
async def download_file(key: str):
    file_path = get_file_path_by_key(REPORTS_PATH, key, allow_directory=False)
    headers = {
        "Content-Disposition": f'attachment; filename="{os.path.basename(file_path)}"'
    }
    mime_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        file_path,
        filename=os.path.basename(file_path),
        headers=headers,
        media_type=mime_type,
    )


@router.post(
    path="/upload_file/{key}",
    dependencies=[Depends(get_current_user)],
    description="Upload file to reports folder",
)
async def upload_file(key: str, file: UploadFile):
    try:
        file_path = get_file_path_by_key(REPORTS_PATH, key, allow_directory=True)
        await upload_file_to_directory(file_path, file)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
    else:
        return {"message": "File uploaded successfully!"}


@router.delete(
    path="/delete_file/{key}",
    dependencies=[Depends(get_current_user)],
    description="Delete file from reports folder",
)
async def delete_file(key: str):
    try:
        delete_file_from_directory(
            get_file_path_by_key(REPORTS_PATH, key, allow_directory=False)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
    else:
        return {"message": "File deleted successfully!"}
