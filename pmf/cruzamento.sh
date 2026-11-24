#!/bin/bash
set -euo pipefail
curl -fsS -o /tmp/ctnca-ctrca.pem https://repository.certum.pl/ctnca-ctrca.pem
openssl x509 -in /tmp/ctnca-ctrca.pem -noout -subject -issuer
sudo cp -a /etc/nginx/ssl/pmf/fullchain.pem /etc/nginx/ssl/pmf/fullchain.pem.bak-antes-cruzamento
sudo sh -c 'cat /etc/nginx/ssl/pmf/fullchain.pem /tmp/ctnca-ctrca.pem > /tmp/fullchain-3.pem'
n=$(grep -c "BEGIN CERTIFICATE" /tmp/fullchain-3.pem)
echo "blocos: $n"
test "$n" = 3
sudo cp /tmp/fullchain-3.pem /etc/nginx/ssl/pmf/fullchain.pem
sudo chown --reference=/etc/nginx/ssl/pmf/fullchain.pem.bak-antes-cruzamento /etc/nginx/ssl/pmf/fullchain.pem
sudo chmod --reference=/etc/nginx/ssl/pmf/fullchain.pem.bak-antes-cruzamento /etc/nginx/ssl/pmf/fullchain.pem
if ! sudo nginx -t; then
  echo "FALHA; restaurando"
  sudo cp -a /etc/nginx/ssl/pmf/fullchain.pem.bak-antes-cruzamento /etc/nginx/ssl/pmf/fullchain.pem
  sudo nginx -t
  exit 1
fi
sudo nginx -s reload
echo | openssl s_client -connect 127.0.0.1:443 -servername api-panico.franca.sp.gov.br -showcerts 2>/dev/null | awk '/BEGIN CERT/{n++} END{print "enviados:", n}'
curl -fsS -o /dev/null -w 'health:%{http_code}\n' https://api-panico.franca.sp.gov.br/health
echo FIM
