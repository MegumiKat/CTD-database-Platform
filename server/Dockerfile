# use the official Python image
FROM python:3.9.10 AS build

# set the working directory in the container
WORKDIR /backend

# copy the dependencies file to the working directory
COPY ./requirements.txt /backend/requirements.txt

# install dependencies
RUN python -m venv venv && \
    ./venv/bin/pip install --upgrade pip && \
    ./venv/bin/pip install --no-cache-dir -r /backend/requirements.txt

# copy the content of the local directory to the working directory
COPY ./app /backend/app
COPY ./main.py /backend/main.py
COPY ./.env.production /backend/.env

# Runtime stage
FROM python:3.9.10-slim

# Configure apt to use mirrors
RUN echo \
    "deb https://mirrors.aliyun.com/debian/ bullseye main non-free contrib\n" \
    "deb https://mirrors.aliyun.com/debian-security/ bullseye-security main\n" \
    "deb https://mirrors.aliyun.com/debian/ bullseye-updates main non-free contrib\n" \
    > /etc/apt/sources.list

# Install gosu for easy step-down from root
RUN apt-get update && apt-get install -y gosu && rm -rf /var/lib/apt/lists/*

# Create a group and user
RUN groupadd -r app-user && useradd -r -g app-user app-user

WORKDIR /backend

# Copy only necessary files from the build stage
#COPY --from=build /usr/local/lib/python3.9/site-packages /usr/local/lib/python3.9/site-packages
COPY --from=build /backend /backend

# Copy the entrypoint script and set the permissions
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Setup virtual environment
ENV PATH="/backend/venv/bin:$PATH" \
    PYTHONPATH="/backend"

EXPOSE 8001

# Run the entrypoint script
ENTRYPOINT ["/entrypoint.sh"]
# command to run on container start
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]