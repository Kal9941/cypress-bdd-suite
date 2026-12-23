import http from 'k6/http';
import { check, sleep } from 'k6';

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';

// 1. Load test configuration options
export const options = {
  // Defines Virtual User (VU) ramp-up, stay, and ramp-down stages
  stages: [
    { duration: '5s', target: 5 },   // Ramp-up: scale up from 0 to 5 VUs over 5 seconds
    { duration: '10s', target: 5 },  // Steady state: maintain 5 concurrent VUs for 10 seconds
    { duration: '5s', target: 0 },   // Ramp-down: scale down to 0 VUs over 5 seconds
  ],
  // Performance SLAs / Thresholds: one latency limit per verb, so a slow write is not hidden by fast reads
  thresholds: {
    http_req_failed: ['rate<0.01'],                      // Error rate must be under 1%
    checks: ['rate>0.99'],                               // Wrong status or payload also fails the run
    'http_req_duration{name:GET /users}': ['p(95)<500'],
    'http_req_duration{name:POST /users}': ['p(95)<800'],
    'http_req_duration{name:PUT /users/1}': ['p(95)<800'],
    'http_req_duration{name:DELETE /users/1}': ['p(95)<800'],
  },
};

const params = (name) => ({ headers: { 'Content-Type': 'application/json' }, tags: { name } });

// 2. Virtual User execution block: one full CRUD round per iteration
export default function () {
  const payload = JSON.stringify({ name: 'Load Test', username: `load_${__VU}_${__ITER}` });
  const echoesUsername = (r) => r.json('username') === `load_${__VU}_${__ITER}`;

  check(http.get(USERS_URL, params('GET /users')), {
    'GET status is 200': (r) => r.status === 200,
    'GET response has users array': (r) => r.json().length > 0,
  });

  check(http.post(USERS_URL, payload, params('POST /users')), {
    'POST status is 201': (r) => r.status === 201,
    'POST echoes the username': echoesUsername,
  });

  check(http.put(`${USERS_URL}/1`, payload, params('PUT /users/1')), {
    'PUT status is 200': (r) => r.status === 200,
    'PUT echoes the username': echoesUsername,
  });

  check(http.del(`${USERS_URL}/1`, null, params('DELETE /users/1')), {
    'DELETE status is 200': (r) => r.status === 200,
  });

  // Pacing: Pause execution for 1 second between virtual user iterations
  sleep(1);
}
