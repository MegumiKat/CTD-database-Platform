#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: aging.py
@time: 2024/12/4 13:29
"""

from sqlalchemy.orm import Session
from typing import List

import app.models.aging as models
import app.schemas.aging as schemas


def get_all_requests(db: Session):
    return db.query(models.AgingRequests).all()


def get_agings_by_sample_grade(db: Session, sample_grade: str):
    return (
        db.query(models.AgingRequests)
        .filter(models.AgingRequests.sample_grade == sample_grade)
        .first()
    )


def create_aging_request(db: Session, request: schemas.AgingRequestCreate):
    db_request = models.AgingRequests(**request.model_dump())
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request


def update_aging_request(db: Session, request: schemas.AgingRequest):
    db_request = (
        db.query(models.AgingRequests)
        .filter(models.AgingRequests.id == request.id)
        .first()
    )
    for key, value in request.model_dump().items():
        if key != "data":
            setattr(db_request, key, value)

    if request.data:
        for data in request.data:
            db_data = (
                db.query(models.AgingData)
                .filter(models.AgingData.id == data.id)
                .first()
            )
            if db_data:
                for data_key, data_value in data.model_dump().items():
                    setattr(db_data, data_key, data_value)
                db_data.grade_id = request.id  # Ensure grade_id is set

    db.commit()
    db.refresh(db_request)
    return db_request


def update_aging_data(db: Session, grade_id: int, data: dict):
    new_data = models.AgingData(**data, grade_id=grade_id)
    db.add(new_data)
    db.commit()
    return (
        db.query(models.AgingData).filter(models.AgingData.grade_id == grade_id).all()
    )


def update_existing_aging_data(db: Session, request_id: int, data: dict):
    db_data = (
        db.query(models.AgingData).filter(models.AgingData.id == request_id).first()
    )
    for key, value in data.items():
        setattr(db_data, key, value)
    db.commit()
    db.refresh(db_data)
    return db_data


# def create_aging_data(db: Session, data: List[schemas.AgingDataCreate], request_id: int):
#     for aging_data in data:
#         db_data = models.AgingData(**aging_data.model_dump(), request_id=request_id)
#         db.add(db_data)
#     db.commit()
#     return db.query(models.AgingData).filter(models.AgingData.request_id == request_id).all()


def delete_aging_request(db: Session, aging_grade_id: int):
    db.query(models.AgingRequests).filter(
        models.AgingRequests.id == aging_grade_id
    ).delete()
    db.commit()
    return True


def delete_aging_data(db: Session, request_id: int):
    db_request = (
        db.query(models.AgingData).filter(models.AgingData.id == request_id).first()
    )
    db.delete(db_request)
    db.commit()
    return db_request
