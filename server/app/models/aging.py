#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: aging.py
@time: 2024/12/4 13:29
"""

from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import TIMESTAMP

from app.database.db import Base


class AgingRequests(Base):
    __tablename__ = "aging_requests"

    id = Column(Integer, primary_key=True, nullable=False, autoincrement=True)
    sample_grade = Column(String(255), nullable=False)
    last_updated = Column(TIMESTAMP(timezone=True), nullable=False)
    data = relationship("AgingData", back_populates="grade", passive_deletes=True)


class AgingData(Base):
    __tablename__ = "aging_data"

    id = Column(Integer, primary_key=True, nullable=False, autoincrement=True)
    sampling_time = Column(String, nullable=False)
    test_date = Column(TIMESTAMP(timezone=True), nullable=False)
    aging_type = Column(String(255), nullable=False)
    fluid_grade = Column(String(255), nullable=True)
    sample_type = Column(String(255), nullable=False)
    lot_number = Column(String(255), nullable=True)
    test_id = Column(String(255), nullable=True)
    supplier = Column(String(255), nullable=False)
    temperature = Column(Integer, nullable=False)
    additional_details = Column(Text, nullable=True)
    grade_id = Column(
        Integer, ForeignKey("aging_requests.id", ondelete="CASCADE"), nullable=False
    )
    tensile_modulus_mean = Column(Float, nullable=True)
    tensile_modulus_std = Column(Float, nullable=True)
    tensile_stress_break_mean = Column(Float, nullable=True)
    tensile_stress_break_std = Column(Float, nullable=True)
    tensile_strain_break_mean = Column(Float, nullable=True)
    tensile_strain_break_std = Column(Float, nullable=True)
    tensile_stress_yield_mean = Column(Float, nullable=True)
    tensile_stress_yield_std = Column(Float, nullable=True)
    tensile_strain_yield_mean = Column(Float, nullable=True)
    tensile_strain_yield_std = Column(Float, nullable=True)
    charpy_notched_mean = Column(Float, nullable=True)
    charpy_notched_std = Column(Float, nullable=True)
    charpy_unnotched_mean = Column(Float, nullable=True)
    charpy_unnotched_std = Column(Float, nullable=True)
    izod_notched_mean = Column(Float, nullable=True)
    izod_notched_std = Column(Float, nullable=True)
    izod_unnotched_mean = Column(Float, nullable=True)
    izod_unnotched_std = Column(Float, nullable=True)
    flexural_modulus_mean = Column(Float, nullable=True)
    flexural_modulus_std = Column(Float, nullable=True)
    flexural_stress_break_mean = Column(Float, nullable=True)
    flexural_stress_break_std = Column(Float, nullable=True)
    flexural_strain_break_mean = Column(Float, nullable=True)
    flexural_strain_break_std = Column(Float, nullable=True)
    grade = relationship("AgingRequests", back_populates="data")
