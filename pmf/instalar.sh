#!/bin/bash
set -euo pipefail
cd ~/deploys/Bot_Pan/pmf
curl -fsS -o /tmp/r39.cer http://certumdvtlsg2r39ca.repository.certum.pl/certumdvtlsg2r39ca.cer
openssl x509 -inform DER -in /tmp/r39.cer -out /tmp/r39.pem
openssl x509 -in STAR_franca_sp_gov_br_apache.crt -out leaf.pem
cat leaf.pem /tmp/r39.pem > fullchain.pem
n=$(grep -c "BEGIN CERTIFICATE" fullchain.pem)
echo "blocos: $n"
test "$n" = 2
openssl verify -untrusted /tmp/r39.pem leaf.pem
sudo cp -a /etc/nginx/ssl/pmf/fullchain.pem /etc/nginx/ssl/pmf/fullchain.pem.bak-2026-10-26
sudo cp -a /etc/nginx/ssl/pmf/pmf.key /etc/nginx/ssl/pmf/pmf.key.bak-2026-10-26
sudo cp fullchain.pem /etc/nginx/ssl/pmf/fullchain.pem
sudo cp franca_wildcard.key /etc/nginx/ssl/pmf/pmf.key
sudo chown --reference=/etc/nginx/ssl/pmf/fullchain.pem.bak-2026-10-26 /etc/nginx/ssl/pmf/fullchain.pem
sudo chmod --reference=/etc/nginx/ssl/pmf/fullchain.pem.bak-2026-10-26 /etc/nginx/ssl/pmf/fullchain.pem
sudo chown --reference=/etc/nginx/ssl/pmf/pmf.key.bak-2026-10-26 /etc/nginx/ssl/pmf/pmf.key
sudo chmod --reference=/etc/nginx/ssl/pmf/pmf.key.bak-2026-10-26 /etc/nginx/ssl/pmf/pmf.key
if ! sudo nginx -t; then
  echo "FALHA nginx -t; restaurando backup"
  sudo cp -a /etc/nginx/ssl/pmf/fullchain.pem.bak-2026-10-26 /etc/nginx/ssl/pmf/fullchain.pem
  sudo cp -a /etc/nginx/ssl/pmf/pmf.key.bak-2026-10-26 /etc/nginx/ssl/pmf/pmf.key
  sudo nginx -t
  exit 1
fi
sudo nginx -s reload
echo | openssl s_client -connect 127.0.0.1:443 -servername api-panico.franca.sp.gov.br 2>/dev/null | openssl x509 -noout -issuer -dates
curl -fsS -o /dev/null -w 'health:%{http_code}\n' https://api-panico.franca.sp.gov.br/health
echo FIM
