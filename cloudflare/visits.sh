#!/usr/bin/env bash
# Visitors per day and group from Sub-X's own counter. Usage: bash visits.sh [days] [--local]
cd "$(dirname "$0")" || exit 1
days=${1:-14}; [[ $days =~ ^[0-9]+$ ]] || { echo "days must be a number"; exit 1; }
where=--remote; [ "$2" = --local ] && where=--local
npx -y wrangler@4.177.0 d1 execute subx-visits $where --json --command \
  "SELECT day, page, COUNT(*) AS visitors, SUM(n) AS views FROM visits WHERE day > date('now', '-$days day') GROUP BY day, page ORDER BY day, visitors DESC" |
  node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let r;try{r=JSON.parse(s.slice(s.indexOf("[")))[0].results}catch(e){console.log(/no such table/.test(s)?"No visits counted yet.":s);return}console.table(r)})'
