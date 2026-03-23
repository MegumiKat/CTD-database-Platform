#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: sample.py
@time: 2025-06-11
"""

from sqlalchemy.orm import Session

import app.models.sample as models
import app.schemas.sample as schemas


def create_sample_info(db: Session, sample_info: schemas.SampleInfoCreate):
    db_sample_info = models.SampleInfo(category=sample_info.category)
    db.add(db_sample_info)
    db.commit()
    db.refresh(db_sample_info)
    return db_sample_info


def get_sample_info_id(db: Session, category: str):
    return (
        db.query(models.SampleInfo)
        .filter(models.SampleInfo.category == category)
        .first()
    )


def get_all_categories_with_options(db: Session):
    return db.query(models.SampleInfo).all()


def get_options_by_category_name(db: Session, category: str):
    return (
        db.query(models.SampleInfo)
        .filter(models.SampleInfo.category == category)
        .first()
    )


def create_category_options(
    db: Session, category_options: schemas.CategoryOptionsCreate, sample_info_id: int
):
    db_category_options = models.CategoryOptions(
        **category_options.model_dump(), category_id=sample_info_id
    )
    db.add(db_category_options)
    db.commit()
    db.refresh(db_category_options)
    return db_category_options


def delete_category_options(db: Session, sample_info_id: int, value: str):
    db_category_options = (
        db.query(models.CategoryOptions)
        .filter(
            models.CategoryOptions.category_id == sample_info_id,
            models.CategoryOptions.value == value,
        )
        .first()
    )
    db.delete(db_category_options)
    db.commit()
    return db_category_options
