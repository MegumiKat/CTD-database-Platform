#!/usr/bin/env python
# coding: utf-8

"""
@author: George Zeng
@contact: george.zeng@syensqo.com
@file: aging.py
@time: 2024/12/3 14:05
"""

from datetime import datetime
from fastapi import APIRouter, Depends, UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.services.auth_service import get_current_user
from app.schemas.aging import (
    AgingRequestCreate,
    AgingRequest,
    AgingDataCreate,
    AgingData,
    AgingResponse,
)
from app.database.crud.aging import (
    get_all_requests,
    get_agings_by_sample_grade,
    create_aging_request,
    delete_aging_request,
    delete_aging_data,
    update_aging_request,
    update_aging_data,
    update_existing_aging_data,
)
from app.services.file_storage_service import upload_file, remove_files, REPORTS_PATH
from app.services.file_parser_service import (
    read_excel,
    read_pdf,
    parse_tensile_table,
    parse_flexural_table,
    parse_impact_table,
)

router = APIRouter()


@router.get(
    path="/all_requests",
    dependencies=[Depends(get_current_user)],
    description="Get all aging requests",
)
async def get_requests(db: Session = Depends(get_db)):
    db_submissions = get_all_requests(db)
    sample_grade_list = []
    for request_submission in db_submissions:
        if not request_submission.data:
            sample_grade_list.append(
                AgingRequest(
                    id=request_submission.id,
                    sample_grade=request_submission.sample_grade,
                    last_updated=request_submission.last_updated,
                )
            )
            continue
        sample_grade_list.append(
            AgingRequest(
                id=request_submission.id,
                sample_grade=request_submission.sample_grade,
                last_updated=request_submission.last_updated,
                data=[AgingData(**data.__dict__) for data in request_submission.data],
            )
        )
    return sample_grade_list


@router.get(
    path="/request_info/{sample_grade}",
    dependencies=[Depends(get_current_user)],
    description="Get aging request by request number",
)
async def get_request(sample_grade: str, db: Session = Depends(get_db)):
    submission = get_agings_by_sample_grade(db, sample_grade)
    if not submission:
        return AgingRequest()
    return AgingRequest(
        id=submission.id,
        sample_grade=submission.sample_grade,
        last_updated=submission.last_updated,
        data=[AgingData(**data.__dict__) for data in submission.data],
    )


@router.post(
    path="/create_request",
    response_model=AgingResponse,
    dependencies=[Depends(get_current_user)],
    description="Create a new aging request",
)
async def create_request(request: AgingRequestCreate, db: Session = Depends(get_db)):
    submission = get_agings_by_sample_grade(db, request.sample_grade)
    timestamp = datetime.now()
    if submission:
        # replace the existing request with the new timestamp
        updated_request = AgingRequest(
            id=submission.id,
            sample_grade=submission.sample_grade,
            last_updated=timestamp,
        )
        update_aging_request(db, updated_request)
        return AgingResponse(
            id=submission.id,
            sample_grade=submission.sample_grade,
            last_updated=timestamp,
            action="update",
        )
    request.last_updated = timestamp
    db_request_submission = create_aging_request(db, request)
    return AgingResponse(
        id=db_request_submission.id,
        sample_grade=db_request_submission.sample_grade,
        last_updated=db_request_submission.last_updated,
        action="create",
    )


@router.post(
    path="/update_request_data/{sample_grade}/{sampling_time}",
    response_model=AgingRequest,
    dependencies=[Depends(get_current_user)],
    description="Update an aging request",
)
async def update_request_data(
    sample_grade: str,
    aging_data: AgingDataCreate,
    filenames: dict,
    db: Session = Depends(get_db),
):
    submission = get_agings_by_sample_grade(db, sample_grade)
    if not submission:
        raise HTTPException(status_code=404, detail="Request not found")
    grade_id = submission.id

    files_path = f"{REPORTS_PATH}/{sample_grade}/{aging_data.sampling_time}Hr"
    tensile = filenames.get("tensile")
    flexural = filenames.get("flexural")
    impact = filenames.get("impact")  # multi files for impact test

    errors = []
    # parse tensile
    tensile_data = {}
    if tensile:  # only parse data when there is a file
        try:
            tensile_data = parse_tensile_table(read_pdf(f"{files_path}/{tensile}"))
        except Exception as e:
            errors.append({"type": "tensile", "file": tensile, "message": str(e)})

    # parse flexural
    flexural_data = {}
    if flexural:  # only parse data when there is a file
        try:
            flexural_data = parse_flexural_table(read_pdf(f"{files_path}/{flexural}"))
        except Exception as e:
            errors.append({"type": "flexural", "file": flexural, "message": str(e)})

    # parse impact
    impact_data = {}
    if impact and len(impact) > 0:  # only parse data when there is a file
        impact_results = []
        for file in impact:
            try:
                sheet = read_excel(f"{files_path}/{file}")
                impact_results.append(sheet)
            except Exception as e:
                errors.append(
                    {
                        "type": "impact",
                        "file": file,
                        "message": f"Excel read failed: {str(e)}",
                    }
                )
        if impact_results:
            try:
                impact_data = parse_impact_table(impact_results)
            except Exception as e:
                errors.append(
                    {
                        "type": "impact",
                        "file": ",".join([f for f in impact]),
                        "message": f"Impact table parsing failed: {str(e)}",
                    }
                )

    # if there are errors, return 400 and detailed structure
    if errors:
        raise HTTPException(status_code=400, detail=errors)

    data = {
        **tensile_data,
        **flexural_data,
        **impact_data,
        "sampling_time": aging_data.sampling_time,
        "test_date": aging_data.test_date,
        "aging_type": aging_data.aging_type,
        "fluid_grade": aging_data.fluid_grade,
        "sample_type": aging_data.sample_type,
        "lot_number": aging_data.lot_number,
        "test_id": aging_data.test_id,
        "supplier": aging_data.supplier,
        "temperature": aging_data.temperature,
        "additional_details": aging_data.additional_details,
    }

    submission.data = update_aging_data(db, grade_id, data)

    return AgingRequest(
        id=submission.id,
        sample_grade=submission.sample_grade,
        last_updated=submission.last_updated,
        data=[AgingData(**data.__dict__) for data in submission.data],
    )


@router.put(
    path="/update_existing_data/{request_id}",
    response_model=AgingData,
    dependencies=[Depends(get_current_user)],
    description="Update an existing aging data",
)
async def update_existing_data(
    request_id: int, data: AgingDataCreate, db: Session = Depends(get_db)
):
    try:
        return update_existing_aging_data(db, request_id, data.model_dump())
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post(
    path="/upload_report/{sample_grade}/{sampling_time}",
    dependencies=[Depends(get_current_user)],
    description="Upload aging report",
)
async def upload_report(sample_grade: str, sampling_time: int, file: UploadFile):
    return await upload_file(file, sample_grade, sampling_time)


@router.delete(
    path="/remove_report/{sample_grade}/{sampling_time}",
    dependencies=[Depends(get_current_user)],
    description="Remove aging reports in a specific folder",
)
async def remove_report(sample_grade: str, sampling_time: int, file_name: str = None):
    return await remove_files(sample_grade, sampling_time, file_name)


@router.delete(
    path="/delete_request/{sample_grade}",
    dependencies=[Depends(get_current_user)],
    description="Delete an aging request",
)
async def delete_request(sample_grade: str, db: Session = Depends(get_db)):
    submission = get_agings_by_sample_grade(db, sample_grade)
    if not submission:
        raise HTTPException(status_code=404, detail="Request not found")
    delete_aging_request(db, submission.id)
    return {"message": f"Request {sample_grade} has been deleted."}


@router.delete(
    path="/delete_request_data/{request_id}",
    dependencies=[Depends(get_current_user)],
    description="Delete an aging request data",
)
async def delete_request_data(request_id: int, db: Session = Depends(get_db)):
    try:
        delete_aging_data(db, request_id)
        return {"message": f"Request data has been deleted."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
