#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: file_parser_service.py
@time: 2024/12/5 11:16
"""

from typing import List, Union
import pymupdf
import pandas as pd
from pandas import DataFrame, ExcelFile


def read_pdf(file_path):
    doc = pymupdf.open(file_path)
    data = pd.DataFrame()
    # Iterate through the pages
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        # Use the find_tables method to locate tables
        tables = page.find_tables()
        if tables:
            data_table = tables[1]
            data = data_table.to_pandas()
        else:
            raise ValueError("No tables found in the PDF")
    return data


def parse_tensile_table(data):
    tensile_data = {
        "tensile_modulus_mean": 0,
        "tensile_modulus_std": 0,
        "tensile_stress_break_mean": 0,
        "tensile_stress_break_std": 0,
        "tensile_strain_break_mean": 0,
        "tensile_strain_break_std": 0,
        "tensile_stress_yield_mean": 0,
        "tensile_stress_yield_std": 0,
        "tensile_strain_yield_mean": 0,
        "tensile_strain_yield_std": 0,
    }
    # get table headers, excluding column Col1
    headers = data.columns[1:]
    revised_headers = [header.replace("\n", " ") for header in headers]

    # insert mean and std value for headers
    for index, header in enumerate(revised_headers):
        if "Modulus" in header:
            tensile_data["tensile_modulus_mean"] = data[headers[index]].values[-2]
            tensile_data["tensile_modulus_std"] = data[headers[index]].values[-1]
        elif "Tensile stress at Break" in header:
            tensile_data["tensile_stress_break_mean"] = data[headers[index]].values[-2]
            tensile_data["tensile_stress_break_std"] = data[headers[index]].values[-1]
        elif "Tensile strain at Break" in header:
            tensile_data["tensile_strain_break_mean"] = data[headers[index]].values[-2]
            tensile_data["tensile_strain_break_std"] = data[headers[index]].values[-1]
        elif "Tensile stress at Yield" in header:
            tensile_data["tensile_stress_yield_mean"] = data[headers[index]].values[-2]
            tensile_data["tensile_stress_yield_std"] = data[headers[index]].values[-1]
        elif "Tensile strain at Yield" in header:
            tensile_data["tensile_strain_yield_mean"] = data[headers[index]].values[-2]
            tensile_data["tensile_strain_yield_std"] = data[headers[index]].values[-1]

    return tensile_data


def parse_flexural_table(data):
    flexural_data = {
        "flexural_modulus_mean": 0,
        "flexural_modulus_std": 0,
        "flexural_stress_break_mean": 0,
        "flexural_stress_break_std": 0,
        "flexural_strain_break_mean": 0,
        "flexural_strain_break_std": 0,
    }
    # get table headers, excluding column Col1
    headers = data.columns[1:]
    revised_headers = [header.replace("\n", " ") for header in headers]

    # insert mean and std value for headers
    for index, header in enumerate(revised_headers):
        if "Modulus" in header:
            flexural_data["flexural_modulus_mean"] = data[headers[index]].values[-2]
            flexural_data["flexural_modulus_std"] = data[headers[index]].values[-1]
        elif "Flexure stress" in header:
            flexural_data["flexural_stress_break_mean"] = data[headers[index]].values[
                -2
            ]
            flexural_data["flexural_stress_break_std"] = data[headers[index]].values[-1]
        elif "Flexure strain" in header:
            flexural_data["flexural_strain_break_mean"] = data[headers[index]].values[
                -2
            ]
            flexural_data["flexural_strain_break_std"] = data[headers[index]].values[-1]

    return flexural_data


def read_excel(file_path):
    sheet_name = ExcelFile(file_path).sheet_names[0]
    if sheet_name == "Sheet1":
        data = pd.read_excel(file_path, sheet_name=sheet_name, header=None)
        return data
    elif sheet_name == "参数":
        param_data = pd.read_excel(file_path, sheet_name="参数", header=None)
        result_data = pd.read_excel(file_path, sheet_name="数据统计", header=None)
        return param_data, result_data
    else:
        raise ValueError("Incompatible impact data")


def read_from_cells(data: DataFrame, cell: str):
    # Convert column letters to a number
    col_str = "".join(filter(str.isalpha, cell))
    col_num = (
        sum((ord(char) - 64) * (26**idx) for idx, char in enumerate(reversed(col_str)))
        - 1
    )
    row_num = int("".join(filter(str.isdigit, cell))) - 1

    cell_data = data.at[row_num, col_num]
    if pd.isna(cell_data):
        return 0
    return cell_data


def parse_impact_table(data: List[Union[DataFrame, tuple]]):
    impact_data = {
        "charpy_notched_mean": 0,
        "charpy_notched_std": 0,
        "charpy_unnotched_mean": 0,
        "charpy_unnotched_std": 0,
        "izod_notched_mean": 0,
        "izod_notched_std": 0,
        "izod_unnotched_mean": 0,
        "izod_unnotched_std": 0,
    }

    for sheet in data:
        if isinstance(sheet, DataFrame):
            method = read_from_cells(sheet, "B3")
            if "Charpy Impact Notched" in method:
                impact_data["charpy_notched_mean"] = read_from_cells(sheet, "C22")
                impact_data["charpy_notched_std"] = read_from_cells(sheet, "C23")
            elif "Charpy Impact Un-notched" in method:
                impact_data["charpy_unnotched_mean"] = read_from_cells(sheet, "C22")
                impact_data["charpy_unnotched_std"] = read_from_cells(sheet, "C23")
            elif "Izod Impact Notched" in method:
                impact_data["izod_notched_mean"] = read_from_cells(sheet, "C22")
                impact_data["izod_notched_std"] = read_from_cells(sheet, "C23")
            elif "Izod Impact Un-notched" in method:
                impact_data["izod_unnotched_mean"] = read_from_cells(sheet, "C22")
                impact_data["izod_unnotched_std"] = read_from_cells(sheet, "C23")
        elif isinstance(sheet, tuple):
            method = read_from_cells(sheet[0], "C2")
            if "Charpy Impact Notched" in method:
                impact_data["charpy_notched_mean"] = read_from_cells(sheet[1], "F3")
                impact_data["charpy_notched_std"] = read_from_cells(sheet[1], "F4")
            elif "Charpy Impact Un-notched" in method:
                impact_data["charpy_unnotched_mean"] = read_from_cells(sheet[1], "F3")
                impact_data["charpy_unnotched_std"] = read_from_cells(sheet[1], "F4")
            elif "Izod Impact Notched" in method:
                impact_data["izod_notched_mean"] = read_from_cells(sheet[1], "F3")
                impact_data["izod_notched_std"] = read_from_cells(sheet[1], "F4")
            elif "Izod Impact Un-notched" in method:
                impact_data["izod_unnotched_mean"] = read_from_cells(sheet[1], "F3")
                impact_data["izod_unnotched_std"] = read_from_cells(sheet[1], "F4")

    return impact_data
