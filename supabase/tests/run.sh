#!/usr/bin/env bash
# Builds a throwaway database, applies the migrations, and checks access for each role.
# Needs a local PostgreSQL 15+ you can create databases on (PGHOST, PGUSER… as usual). Never point it at Supabase.
set -euo pipefail
cd "$(dirname "$0")"
db="anh_test_$$"
createdb "$db"; trap 'dropdb --if-exists "$db"' EXIT
run() { psql -X -q -v ON_ERROR_STOP=1 -d "$db" "$@"; }
log="/tmp/$db.log"; : > "$log"
check() { run -A -t -f "$1" 2>&1 | sed -n 's/.*NOTICE:  //p; /ERROR/p; /FAIL/p' | tee -a "$log"; }
m=../migrations
run -f stub.sql
for f in 0001_schema 0002_security 0003_storage 0004_seed 0004_seed; do run -f "$m/$f.sql"; done
# a site already in use: staff have edited a project and added another
run -c "update projects set status='Edited status', summary='Edited summary', features=array['Edited feature'] where slug='bonoful-tower'" \
    -c "insert into projects (slug, name, is_published) values ('older-project', 'Older project', false)"
for f in 0005_project_details 0006_project_data 0006_project_data; do run -f "$m/$f.sql"; done
run -c "update projects set unit_size='Edited size' where slug='maskanda-garden-city'"
for f in 0007_project_drawings 0008_approved_details 0008_approved_details; do run -f "$m/$f.sql"; done
# staff have since reworded the introduction and added the portrait; 0009 may touch neither
run -c "update site_settings set value = value || '{\"intro\":\"Edited intro\",\"photo_path\":\"site/portrait.webp\"}' where key='leadership'"
for f in 0009_founder_and_homepage 0009_founder_and_homepage; do run -f "$m/$f.sql"; done
check upgrade.sql
check founder.sql
check access.sql
if grep -qE 'ERROR|FAIL' "$log"; then echo "Database checks FAILED"; exit 1; fi
echo "$(grep -c '^ok' "$log") database checks passed"
