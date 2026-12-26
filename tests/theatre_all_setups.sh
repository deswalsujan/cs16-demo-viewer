cd "$(dirname "$0")"
# python3, as on the Mac and on GitHub; on Windows python3 is only the Microsoft Store's shortcut, which runs nothing
PY=python3; "$PY" -c '' >/dev/null 2>&1 || PY=python
for cfg in "mac14 1512 982 2" "mac13 1440 900 2" "win1080 1920 1080 1" "win1080at125 1536 864 1.25" "win1440at150 1707 960 1.5"; do
  set -- $cfg; timeout 1200 "$PY" theatre_test.py "${PAGE:-../index.html}" $1 $2 $3 $4 > th_$1.log 2>&1; grep -E '^==|FAIL|passed' th_$1.log
done
