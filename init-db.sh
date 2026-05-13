#!/bin/bash
# Auto-creates all 5 databases when PostgreSQL container starts
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    CREATE DATABASE userdb;
    CREATE DATABASE operatordb;
    CREATE DATABASE rechargedb;
    CREATE DATABASE paymentdb;
    CREATE DATABASE notificationdb;
EOSQL

echo "All 5 OmniCharge databases created"
