#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: llm.py
@time: 2025/04/14 10:00
"""


from fastapi import APIRouter, Depends, HTTPException
import json

from app.services.auth_service import get_current_user
from app.services.llm_service import chat_db
from app.schemas.chat import ChatRequest

router = APIRouter()


@router.post(
    path="/chat",
    dependencies=[Depends(get_current_user)],
    description="chat with the database",
)
async def chat(request: ChatRequest):
    response = chat_db(request.prompt, request.path)
    try:
        response_json = response.to_json()
        # convert json to dict
        response_dict = json.loads(response_json)
        return response_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"{e}")
