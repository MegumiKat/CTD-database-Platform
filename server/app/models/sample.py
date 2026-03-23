#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: sample.py
@time: 2025-06-11
"""

from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database.db import Base


class SampleInfo(Base):
    __tablename__ = "sample_info"

    id = Column(Integer, primary_key=True, nullable=False, autoincrement=True)
    category = Column(String(100), nullable=False, unique=True)
    options = relationship("CategoryOptions", back_populates="category")


class CategoryOptions(Base):
    __tablename__ = "category_options"

    id = Column(Integer, primary_key=True, nullable=False, autoincrement=True)
    category_id = Column(
        Integer, ForeignKey("sample_info.id", ondelete="CASCADE"), nullable=False
    )
    value = Column(String(100), nullable=False)
    label = Column(String(100), nullable=False)
    category = relationship("SampleInfo", back_populates="options")
