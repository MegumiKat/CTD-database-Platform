#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: aging.py
@time: 2024/12/4 13:29
"""

from pydantic import BaseModel
from typing import Optional, List, Literal
from datetime import datetime


class AgingDataBase(BaseModel):
    sampling_time: int
    test_date: datetime
    aging_type: str
    fluid_grade: Optional[str] = None
    sample_type: str
    lot_number: Optional[str] = None
    test_id: Optional[str] = None
    supplier: str
    temperature: int
    additional_details: Optional[str] = None
    tensile_modulus_mean: Optional[float] = None
    tensile_modulus_std: Optional[float] = None
    tensile_stress_break_mean: Optional[float] = None
    tensile_stress_break_std: Optional[float] = None
    tensile_strain_break_mean: Optional[float] = None
    tensile_strain_break_std: Optional[float] = None
    tensile_stress_yield_mean: Optional[float] = None
    tensile_stress_yield_std: Optional[float] = None
    tensile_strain_yield_mean: Optional[float] = None
    tensile_strain_yield_std: Optional[float] = None
    charpy_notched_mean: Optional[float] = None
    charpy_notched_std: Optional[float] = None
    charpy_unnotched_mean: Optional[float] = None
    charpy_unnotched_std: Optional[float] = None
    izod_notched_mean: Optional[float] = None
    izod_notched_std: Optional[float] = None
    izod_unnotched_mean: Optional[float] = None
    izod_unnotched_std: Optional[float] = None
    flexural_modulus_mean: Optional[float] = None
    flexural_modulus_std: Optional[float] = None
    flexural_stress_break_mean: Optional[float] = None
    flexural_stress_break_std: Optional[float] = None
    flexural_strain_break_mean: Optional[float] = None
    flexural_strain_break_std: Optional[float] = None


class AgingDataCreate(AgingDataBase):
    pass


class AgingData(AgingDataBase):
    id: int
    grade_id: int

    class Config:
        from_attributes = True


class AgingRequestBase(BaseModel):
    sample_grade: str
    last_updated: Optional[datetime] = None


class AgingRequestCreate(AgingRequestBase):
    pass


class AgingResponse(AgingRequestBase):
    id: int
    action: Literal["create", "update"]

    class Config:
        from_attributes = True


class AgingRequest(AgingRequestBase):
    id: int
    data: List[AgingData] = []

    class Config:
        from_attributes = True
