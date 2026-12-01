# Nginx: 가상 예시와 참고 자료

- [Beginner’s Guide](https://nginx.org/en/docs/beginners_guide.html#static): 정적 파일 제공과 프록시 설정 예시.
- [HTTP Proxy Module](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass): 전달 대상, URI 처리, Upstream 실패와 재시도.
- [HTTP load balancing](https://nginx.org/en/docs/http/load_balancing.html): Round Robin, Least Connections와 세션의 관계.
- [Configuring HTTPS servers](https://nginx.org/en/docs/http/configuring_https_servers.html): 클라이언트 측 HTTPS 설정.
- [proxy_read_timeout](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout): 전체 시간 제한이 아니라 Upstream 읽기 사이의 시간 제한.
- [HTTP Status Codes · RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-server-error-5xx): 502와 504의 의미.

레슨의 요청 수와 대기 시간은 예시입니다. 두 장애 장면은 원인을 한 가지씩 보여주기 위해 백엔드 한 대와 대체 대상이 없는 경우만 다룹니다. TLS 종료 예시의 내부 HTTP는 구성에 따른 선택이며, 내부 구간의 보안 요건이 있다면 별도로 HTTPS를 적용할 수 있습니다. 입구와 정적 파일 그림은 동작을 설명하기 위해 새로 그린 SVG입니다.
