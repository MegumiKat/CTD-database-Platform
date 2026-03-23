#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: sample.py
@time: 2025-06-11
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.crud.sample import (
    create_sample_info,
    create_category_options,
    get_options_by_category_name,
    get_sample_info_id,
    get_all_categories_with_options,
    delete_category_options,
)
from app.database.db import get_db
from app.schemas.sample import (
    SampleInfoCreate,
    SampleInfo,
    CategoryOptionsCreate,
    CategoryOptions,
)
from app.services.auth_service import get_current_user

router = APIRouter()


@router.post(
    path="/create_new_category",
    response_model=SampleInfo,
    dependencies=[Depends(get_current_user)],
    description="Create new category for sample information",
)
async def create_new_category(
    category: SampleInfoCreate, db: Session = Depends(get_db)
):
    if get_options_by_category_name(db, category.category):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Category already exists"
        )
    db_sample_info = create_sample_info(db, category)
    return SampleInfo(id=db_sample_info.id, category=db_sample_info.category)


@router.post(
    path="/create_new_category_option/{category}",
    response_model=CategoryOptions,
    dependencies=[Depends(get_current_user)],
    description="Create new category options for sample information category",
)
async def create_new_category_options(
    category_options: CategoryOptionsCreate,
    category: str,
    db: Session = Depends(get_db),
):
    sample_info_id = get_sample_info_id(db, category)
    if not sample_info_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
        )
    db_category_options = create_category_options(
        db, category_options, sample_info_id.id
    )
    return CategoryOptions(
        id=db_category_options.id,
        category_id=db_category_options.category_id,
        value=db_category_options.value,
        label=db_category_options.label,
    )


@router.get(
    path="/get_all_categories",
    dependencies=[Depends(get_current_user)],
    description="Get all categories for sample information",
)
async def get_all_categories(db: Session = Depends(get_db)):
    db_sample_info = get_all_categories_with_options(db)
    category_list = []
    for sample_info in db_sample_info:
        category_data = {
            "category": sample_info.category,
            "id": sample_info.id,
            "options": [
                {
                    "value": option.value,
                    "label": option.label,
                    "id": option.id,
                    "category_id": option.category_id,
                }
                for option in (sample_info.options or [])
            ],
        }
        category_list.append(category_data)
    return category_list


@router.get(
    path="/get_category_options/{category}",
    response_model=SampleInfo,
    dependencies=[Depends(get_current_user)],
    description="Get category options by category name",
)
async def get_category_options(category: str, db: Session = Depends(get_db)):
    db_sample_info = get_options_by_category_name(db, category)
    if not db_sample_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
        )
    if not db_sample_info.options:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category options not found, please create",
        )
    return SampleInfo(
        id=db_sample_info.id,
        category=db_sample_info.category,
        options=[
            CategoryOptions(
                id=option.id,
                category_id=option.category_id,
                value=option.value,
                label=option.label,
            )
            for option in db_sample_info.options
        ],
    )


@router.delete(
    path="/delete_category_option/{category}/{value}",
    dependencies=[Depends(get_current_user)],
    description="Delete category options by category name and value",
)
async def delete_category_option(
    category: str, value: str, db: Session = Depends(get_db)
):
    sample_info = get_sample_info_id(db, category)
    if not sample_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
        )
    db_category_options = delete_category_options(db, sample_info.id, value)
    return db_category_options
