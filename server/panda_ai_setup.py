import pandasai as pai


sql_table = pai.create(
    path="ctd/aging-requests",
    description="A table of aging requests",
    source={
        "type": "postgres",
        "connection": {
            "host": "localhost",
            "port": 5432,
            "user": "postgres",
            "password": "Solv@y202503",
            "database": "CTD_aging_database",
        },
        "table": "aging_requests",
    },
    columns=[
        {
            "name": "sample_grade",
            "type": "string",
            "description": "The grade of the sample",
        },
        {
            "name": "id",
            "type": "integer",
            "description": "The id of the aging request, the reference to the aging data",
        },
        {
            "name": "last_updated",
            "type": "datetime",
            "description": "The date of the last update",
        },
    ],
)


sql_table = pai.create(
    path="ctd/aging-data",
    description="A table of aging data",
    source={
        "type": "postgres",
        "connection": {
            "host": "localhost",
            "port": 5432,
            "user": "postgres",
            "password": "Solv@y202503",
            "database": "CTD_aging_database",
        },
        "table": "aging_data",
    },
    columns=[
        {
            "name": "id",
            "type": "integer",
            "description": "The unique identifier of the aging data",
        },
        {
            "name": "sampling_time",
            "type": "string",
            "description": "The sampling time in hours",
        },
        {
            "name": "test_date",
            "type": "datetime",
            "description": "The date of the test",
        },
        {
            "name": "aging_type",
            "type": "string",
            "description": "The type of aging",
        },
        {
            "name": "fluid_grade",
            "type": "string",
            "description": "The grade of the fluid",
        },
        {
            "name": "sample_type",
            "type": "string",
            "description": "The type of sample",
        },
        {
            "name": "lot_number",
            "type": "string",
            "description": "The lot number",
        },
        {
            "name": "test_id",
            "type": "string",
            "description": "The test identifier",
        },
        {
            "name": "supplier",
            "type": "string",
            "description": "The supplier name",
        },
        {
            "name": "temperature",
            "type": "integer",
            "description": "The test temperature in Celsius",
        },
        {
            "name": "additional_details",
            "type": "string",
            "description": "Additional information",
        },
        {
            "name": "grade_id",
            "type": "integer",
            "description": "Foreign key to the aging_requests table",
        },
        {
            "name": "tensile_modulus_mean",
            "type": "float",
            "description": "Mean value of tensile modulus",
        },
        {
            "name": "tensile_modulus_std",
            "type": "float",
            "description": "Standard deviation of tensile modulus",
        },
        {
            "name": "tensile_stress_break_mean",
            "type": "float",
            "description": "Mean value of tensile stress at break",
        },
        {
            "name": "tensile_stress_break_std",
            "type": "float",
            "description": "Standard deviation of tensile stress at break",
        },
        {
            "name": "tensile_strain_break_mean",
            "type": "float",
            "description": "Mean value of tensile strain at break",
        },
        {
            "name": "tensile_strain_break_std",
            "type": "float",
            "description": "Standard deviation of tensile strain at break",
        },
        {
            "name": "tensile_stress_yield_mean",
            "type": "float",
            "description": "Mean value of tensile stress at yield",
        },
        {
            "name": "tensile_stress_yield_std",
            "type": "float",
            "description": "Standard deviation of tensile stress at yield",
        },
        {
            "name": "tensile_strain_yield_mean",
            "type": "float",
            "description": "Mean value of tensile strain at yield",
        },
        {
            "name": "tensile_strain_yield_std",
            "type": "float",
            "description": "Standard deviation of tensile strain at yield",
        },
        {
            "name": "charpy_notched_mean",
            "type": "float",
            "description": "Mean value of notched Charpy impact strength",
        },
        {
            "name": "charpy_notched_std",
            "type": "float",
            "description": "Standard deviation of notched Charpy impact strength",
        },
        {
            "name": "charpy_unnotched_mean",
            "type": "float",
            "description": "Mean value of unnotched Charpy impact strength",
        },
        {
            "name": "charpy_unnotched_std",
            "type": "float",
            "description": "Standard deviation of unnotched Charpy impact strength",
        },
        {
            "name": "izod_notched_mean",
            "type": "float",
            "description": "Mean value of notched Izod impact strength",
        },
        {
            "name": "izod_notched_std",
            "type": "float",
            "description": "Standard deviation of notched Izod impact strength",
        },
        {
            "name": "izod_unnotched_mean",
            "type": "float",
            "description": "Mean value of unnotched Izod impact strength",
        },
        {
            "name": "izod_unnotched_std",
            "type": "float",
            "description": "Standard deviation of unnotched Izod impact strength",
        },
        {
            "name": "flexural_modulus_mean",
            "type": "float",
            "description": "Mean value of flexural modulus",
        },
        {
            "name": "flexural_modulus_std",
            "type": "float",
            "description": "Standard deviation of flexural modulus",
        },
        {
            "name": "flexural_stress_break_mean",
            "type": "float",
            "description": "Mean value of flexural stress at break",
        },
        {
            "name": "flexural_stress_break_std",
            "type": "float",
            "description": "Standard deviation of flexural stress at break",
        },
        {
            "name": "flexural_strain_break_mean",
            "type": "float",
            "description": "Mean value of flexural strain at break",
        },
        {
            "name": "flexural_strain_break_std",
            "type": "float",
            "description": "Standard deviation of flexural strain at break",
        },
    ],
)
