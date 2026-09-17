# FAQ — OSRM snap Bot_Pan

1. **O mapa vai chamar Google Roads?** Nao. Roads permanece OFF.
2. **Onde roda o OSRM?** No stack SAMU (`samu-osrm`). Bot_Pan e cliente.
3. **E se o OSRM cair?** Grava GPS cru (`raw_gps`); APK segue enviando.
4. **Como rollback?** `SNAP_BACKEND=raw` e recreate do backend (<= 15 min).
5. **O GET /stations/map chama OSRM?** Nao. Le `road_path` ja gravado.
6. **Por que o rastro nao corta quarteirao?** Match + guarda 2,4x corda + path persistido.
7. **Places API?** Fora. So estilos POI do Maps JS.
8. **Preciso Redis no Bot_Pan?** Nao. Default `SNAP_CACHE=memory`.
9. **M2M muda?** Scopes iguais; payload ganha `path` e `snapSource`.
10. **Canario auto?** So apos visto PH4; default Git = `raw`. Ambiente teste VM067: `SNAP_BACKEND=auto`.
11. **Backup no VM067?** Preferir Windows `F:\VS-WSL-Backup\Bot_Pan`. Se `/mnt/f` nao montado, fallback `$HOME/VS-vm067-Backup/Bot_Pan`.
12. **Quem atualiza a malha OSM?** Dono = stack SAMU / plantao TI (`franca-110km.*` em `samu-operacional/data/osm`).
13. **TARM/mesa muda?** Nao no pânico; Eventos ao Vivo ganha rastro nas ruas.
14. **Se aparecer SKU Roads no billing?** Incidente — desligar flag e toggle.
15. **Por que varias cordas laranja antigas?** Historico `raw_gps` sem `road_path`. Config: gap + limitar janela recente.
16. **O Bot_Pan sobe OSRM proprio?** Nao. Cliente da rede `samu_operacional_net_prod`.
17. **Comunicado plantao?** [`COMUNICADO_OSRM_PLANTAO_2026-09-16.md`](./COMUNICADO_OSRM_PLANTAO_2026-09-16.md).
