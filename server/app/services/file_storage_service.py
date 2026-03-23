#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: file_storage_service.py
@time: 2024/12/5 11:13
"""

import os
from fastapi.exceptions import HTTPException
from app.core.config import Settings


settings = Settings(_env_file=".env", _env_file_encoding="utf-8")
REPORTS_PATH = settings.REPORTS_PATH


async def upload_file(file, request_number, sampling_time):
    reports_save_path = os.path.join(REPORTS_PATH, request_number, f"{sampling_time}Hr")
    if not os.path.exists(REPORTS_PATH):
        os.makedirs(REPORTS_PATH)
    if not os.path.exists(reports_save_path):
        os.makedirs(reports_save_path)
    save_file = os.path.join(reports_save_path, file.filename)
    with open(save_file, "wb") as f:
        data = await file.read()
        f.write(data)
    return {"filename": file.filename, "content_type": file.content_type}


async def remove_files(request_number, sampling_time, file_name=None):
    folder_path = os.path.join(REPORTS_PATH, request_number, f"{sampling_time}Hr")
    if not os.path.exists(folder_path):
        raise HTTPException(status_code=404, detail="No folder found.")
    else:
        # remove all files in the folder if no file name specified
        if file_name:
            os.remove(os.path.join(folder_path, file_name))
            return {"message": f"{file_name} has been removed."}
        else:
            for file in os.listdir(folder_path):
                os.remove(os.path.join(folder_path, file))
            return {"message": f"All files in {request_number}/{sampling_time}Hr have been removed."}
