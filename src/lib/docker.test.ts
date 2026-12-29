import { describe, it, expect } from 'vitest';
import { buildDockerRequestOptions } from './docker';

describe('buildDockerRequestOptions', () => {
  it('http:// 기반 docker-socket-proxy 주소를 hostname/port 옵션으로 변환한다', () => {
    const opts = buildDockerRequestOptions(
      '/containers/json?all=true',
      'GET',
      'http://docker-socket-proxy:2375'
    );

    expect(opts).toEqual({
      hostname: 'docker-socket-proxy',
      port: 2375,
      path: '/containers/json?all=true',
      method: 'GET',
    });
    expect(opts.socketPath).toBeUndefined();
  });

  it('tcp:// 주소를 지원하고 포트 미지정 시 기본 2375를 사용한다', () => {
    const opts = buildDockerRequestOptions(
      '/containers/abc123/restart',
      'POST',
      'tcp://docker-socket-proxy'
    );

    expect(opts).toEqual({
      hostname: 'docker-socket-proxy',
      port: 2375,
      path: '/containers/abc123/restart',
      method: 'POST',
    });
  });

  it('기존 unix:// 소켓 경로와 순수 파일 경로를 하위 호환 지원한다', () => {
    expect(
      buildDockerRequestOptions('/version', 'GET', 'unix:///var/run/docker.sock')
    ).toEqual({
      socketPath: '/var/run/docker.sock',
      path: '/version',
      method: 'GET',
    });

    expect(
      buildDockerRequestOptions('/info', 'GET', '/var/run/docker.sock')
    ).toEqual({
      socketPath: '/var/run/docker.sock',
      path: '/info',
      method: 'GET',
    });
  });
});
