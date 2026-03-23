#!/bin/sh
chown -R app-user:app-user /backend/reports
exec gosu app-user "$@"
