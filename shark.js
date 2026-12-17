(() => {
  const shark = document.getElementById('shark');
  if (!shark) return;

  const brand = document.querySelector('.brand');
  const isBackgroundMode = shark.dataset.mode === 'background';
  const STORAGE_KEY = 'shark_shared_state';

  const CONFIG = {
    autoGlideSpeed: 0.75,    // 자율 유영 기본 활공 속도
    autoThrust: 1.35,        // 자율 유영 꼬리 추진 가속량
    followGlideSpeed: 2.4,   // 추적 모드 기본 활공 속도
    followThrust: 3.8,       // 추적 모드 꼬리 추진 가속량
    drag: 0.032,             // 활공 감속률
    turnRateAuto: 0.022,     // 자율 유영 기본 선회 각속도
    turnRateFollow: 0.075,   // 추적 모드 선회 각속도
    waveAmp: 0.34,           // 유영 궤적 사인파 진폭 (rad)
    waveFreq: 0.02,          // 궤적 곡선 주기
    strokeFreq: 0.042,       // 꼬리 추진 주기
    maxPitch: 0.78,          // 최대 상하 기울기 (약 45도)
    idleToAutoFrames: 180,   // 포인터 무입력 시 자율 유영 복귀 대기 (약 3초)
    topMargin: 6,
    edgeMargin: 12
  };

  const validNum = (v, fallback) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

  let currentX = (window.innerWidth || 1000) / 2;
  let currentY = (window.innerHeight || 800) / 2;
  let targetX = currentX;
  let targetY = currentY;
  let rawMouseX = currentX;
  let rawMouseY = currentY;

  let heading = 0;
  let speed = CONFIG.autoGlideSpeed;
  let direction = 1;
  let currentScaleX = 1;
  let currentPitch = 0;

  let swimPhase = Math.random() * Math.PI * 2;
  let strokePhase = Math.random() * Math.PI * 2;

  let isMouseOutside = false;
  let isAutoSwimming = true;
  let autoTimer = 0;
  let noticeTimer = 0;
  let chaseFactor = 0;
  let leaveTimer = 0;
  let idleTimer = 0;

  // 페이지 이동 시 직전 상태 안전 복원
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      const state = JSON.parse(saved);
      currentX = validNum(state.currentX, currentX);
      currentY = validNum(state.currentY, currentY);
      targetX = validNum(state.targetX, targetX);
      targetY = validNum(state.targetY, targetY);
      rawMouseX = targetX;
      rawMouseY = targetY;
      direction = state.direction === -1 ? -1 : 1;
      heading = validNum(state.heading, direction === -1 ? Math.PI : 0);
      speed = Math.max(0, validNum(state.speed, speed));
      currentScaleX = direction;
      currentPitch = validNum(state.currentPitch, 0);
      autoTimer = Math.max(0, validNum(state.autoTimer, 0));
    }
  } catch (e) {}

  // 초기 로드 시 좌상단(0, 0) 깜빡임 방지
  shark.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scaleX(${currentScaleX}) rotate(${currentPitch}rad)`;

  function normalizeAngle(angle) {
    if (!Number.isFinite(angle)) return 0;
    return Math.atan2(Math.sin(angle), Math.cos(angle));
  }

  function pickNewAutoTarget(minX, maxX, minY, maxY) {
    const padX = Math.min(120, (maxX - minX) / 4);
    const padY = Math.min(90, (maxY - minY) / 4);
    targetX = minX + padX + Math.random() * Math.max(0, maxX - minX - padX * 2);
    targetY = minY + padY + Math.random() * Math.max(0, maxY - minY - padY * 2);
    autoTimer = 220 + Math.floor(Math.random() * 180);
  }

  function onPointerMove(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    rawMouseX = x;
    rawMouseY = y;
    isMouseOutside = false;
    idleTimer = 0;

    if (isAutoSwimming) {
      isAutoSwimming = false;
      noticeTimer = 6;
      chaseFactor = 0;
    }
  }

  if (!isBackgroundMode) {
    window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));

    document.addEventListener('mouseleave', (e) => {
      isMouseOutside = true;
      leaveTimer = 45;
      if (Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) {
        rawMouseX = e.clientX;
        rawMouseY = e.clientY;
        targetX = e.clientX;
        targetY = e.clientY;
      }
    });

    window.addEventListener('blur', () => {
      isMouseOutside = true;
      isAutoSwimming = true;
      autoTimer = 0;
    });

    window.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  }

  function saveSharkState() {
    if (!Number.isFinite(currentX) || !Number.isFinite(currentY)) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentX,
          currentY,
          targetX,
          targetY,
          heading,
          speed,
          direction,
          currentPitch,
          autoTimer
        })
      );
    } catch (e) {}
  }

  const sharkImg = shark.querySelector('img');
  let bounds = {
    isMobile: false,
    minX: 112,
    maxX: Math.max(112, (window.innerWidth || 1000) - 112),
    minY: 80,
    maxY: Math.max(80, (window.innerHeight || 800) - 62)
  };

  function updateBounds() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw === 0 || vh === 0) return;

    const isMobile = vw <= 768;
    const halfW = (shark.offsetWidth / 2) || (isMobile ? 50 : 100);
    const halfH = (shark.offsetHeight / 2) || (isMobile ? 25 : 50);
    const textBottom = brand ? brand.getBoundingClientRect().bottom : 0;

    const minX = halfW + CONFIG.edgeMargin;
    const maxX = Math.max(minX, vw - halfW - CONFIG.edgeMargin);
    const minY = isBackgroundMode ? (halfH + CONFIG.edgeMargin) : (textBottom + halfH + CONFIG.topMargin);
    const maxY = Math.max(minY, vh - halfH - CONFIG.edgeMargin);

    bounds = { isMobile, minX, maxX, minY, maxY };
  }

  updateBounds();
  window.addEventListener('resize', updateBounds, { passive: true });
  if (sharkImg && !sharkImg.complete) {
    sharkImg.addEventListener('load', updateBounds, { once: true });
  }

  window.addEventListener('pagehide', saveSharkState);

  let lastTime = null;
  let rafId = null;

  function scheduleNextFrame() {
    if (rafId === null && !document.hidden) {
      rafId = requestAnimationFrame(animate);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveSharkState();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = null;
    } else {
      updateBounds();
      scheduleNextFrame();
    }
  });

  function animate(now) {
    rafId = null;
    if (document.hidden) return;

    const timestamp = Number.isFinite(now) ? now : performance.now();
    if (lastTime === null) lastTime = timestamp;
    const dt = Math.max(0, Math.min(2, (timestamp - lastTime) / 16.667));
    lastTime = timestamp;

    const { isMobile, minX, maxX, minY, maxY } = bounds;

    // 이상치 감지 시 중앙으로 자동 복구
    if (
      !Number.isFinite(currentX) ||
      !Number.isFinite(currentY) ||
      !Number.isFinite(heading) ||
      !Number.isFinite(speed)
    ) {
      currentX = (minX + maxX) / 2;
      currentY = (minY + maxY) / 2;
      heading = 0;
      speed = CONFIG.autoGlideSpeed;
      currentPitch = 0;
      isAutoSwimming = true;
      pickNewAutoTarget(minX, maxX, minY, maxY);
    }

    if (isAutoSwimming) {
      if (autoTimer <= 0 || Math.hypot(targetX - currentX, targetY - currentY) < 80) {
        pickNewAutoTarget(minX, maxX, minY, maxY);
      }
      autoTimer -= dt;
    } else if (!isMouseOutside) {
      targetX += (rawMouseX - targetX) * 0.12 * dt;
      targetY += (rawMouseY - targetY) * 0.12 * dt;
    }

    const clampedX = Math.max(minX, Math.min(maxX, targetX));
    const clampedY = Math.max(minY, Math.min(maxY, targetY));

    const dx = clampedX - currentX;
    const dy = clampedY - currentY;
    const dist = Math.hypot(dx, dy);

    if (!isAutoSwimming) {
      if (noticeTimer > 0) {
        noticeTimer -= dt;
      } else {
        chaseFactor = Math.min(1, chaseFactor + 0.045 * dt);
      }

      if (!isMouseOutside) {
        idleTimer += dt;
        if ((idleTimer > CONFIG.idleToAutoFrames && dist < 60) || idleTimer > CONFIG.idleToAutoFrames * 2) {
          isAutoSwimming = true;
          pickNewAutoTarget(minX, maxX, minY, maxY);
        }
      }
    }

    // 1. 유영 궤적 및 조향
    swimPhase += CONFIG.waveFreq * dt;
    const wander = (Math.sin(swimPhase) + 0.45 * Math.sin(swimPhase * 0.43)) * CONFIG.waveAmp;

    let desiredHeading = heading;
    let wallUrgency = 0;

    if (isAutoSwimming || dist > 28) {
      const baseAngle = Math.atan2(dy, dx);
      const waveWeight = isAutoSwimming ? 1 : Math.min(1, dist / 260) * 0.45;
      desiredHeading = baseAngle + wander * waveWeight;
    }

    if (isAutoSwimming) {
      const avoidXDist = Math.min(isMobile ? 48 : 110, (maxX - minX) * 0.35);
      const avoidYDist = Math.min(isMobile ? 48 : 110, (maxY - minY) * 0.35);
      let avoidX = 0;
      let avoidY = 0;

      if (avoidXDist > 0) {
        if (currentX < minX + avoidXDist) avoidX = (minX + avoidXDist - currentX) / avoidXDist;
        else if (currentX > maxX - avoidXDist) avoidX = -(currentX - (maxX - avoidXDist)) / avoidXDist;
      }
      if (avoidYDist > 0) {
        if (currentY < minY + avoidYDist) avoidY = (minY + avoidYDist - currentY) / avoidYDist;
        else if (currentY > maxY - avoidYDist) avoidY = -(currentY - (maxY - avoidYDist)) / avoidYDist;
      }

      wallUrgency = Math.min(1, Math.hypot(avoidX, avoidY));
      if (wallUrgency > 0) {
        const steerX = Math.cos(desiredHeading) + avoidX * 2.4;
        const steerY = Math.sin(desiredHeading) + avoidY * 2.4;
        desiredHeading = Math.atan2(steerY, steerX);
      }
    }

    if (isAutoSwimming || dist > 28) {
      const diff = normalizeAngle(desiredHeading - heading);
      const maxTurn = (isAutoSwimming
        ? CONFIG.turnRateAuto * (1 + wallUrgency * 1.6)
        : CONFIG.turnRateFollow) * dt;
      heading = normalizeAngle(heading + Math.max(-maxTurn, Math.min(maxTurn, diff)));
    }

    // 2. 속도 변화 (추진-활공 물리)
    const strokeRate = isAutoSwimming ? CONFIG.strokeFreq : CONFIG.strokeFreq * (1 + chaseFactor * 0.55);
    strokePhase += strokeRate * dt;
    const strokeWave = Math.sin(strokePhase);
    const thrustPulse = strokeWave > 0.65 ? Math.pow((strokeWave - 0.65) / 0.35, 2) : 0;

    const arrivalFactor = isAutoSwimming ? 1 : Math.min(1, dist / 140);
    const glideTarget = (isAutoSwimming ? CONFIG.autoGlideSpeed : CONFIG.followGlideSpeed * chaseFactor) * arrivalFactor;
    const thrustForce = (isAutoSwimming ? CONFIG.autoThrust : CONFIG.followThrust * chaseFactor) * arrivalFactor;

    speed += thrustPulse * thrustForce * 0.14 * dt;
    speed += (glideTarget - speed) * CONFIG.drag * dt;

    const vx = Math.cos(heading) * speed;
    const vy = Math.sin(heading) * speed;

    currentX = Math.max(minX, Math.min(maxX, currentX + vx * dt));
    currentY = Math.max(minY, Math.min(maxY, currentY + vy * dt));

    // 마우스 화면 이탈 후 자율 유영 복귀
    if (!isBackgroundMode && isMouseOutside && !isAutoSwimming) {
      leaveTimer -= dt;
      const atEdge = currentX <= minX + 2 || currentX >= maxX - 2 || currentY <= minY + 2 || currentY >= maxY - 2;
      if (leaveTimer <= 0 || dist < 60 || atEdge) {
        isAutoSwimming = true;
        pickNewAutoTarget(minX, maxX, minY, maxY);
      }
    }

    // 3. 진행 방향 기반 좌우 반전 + 상하 회전 보간
    if (Math.abs(vx) > 0.18) {
      direction = vx > 0 ? 1 : -1;
    }
    currentScaleX += (direction - currentScaleX) * Math.min(1, 0.1 * dt);

    const rawPitch = speed > 0.12 ? Math.atan2(vy, Math.max(Math.abs(vx), 0.35)) : 0;
    const clampedPitch = Math.max(-CONFIG.maxPitch, Math.min(CONFIG.maxPitch, rawPitch));
    currentPitch += (clampedPitch - currentPitch) * Math.min(1, 0.1 * dt);

    shark.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scaleX(${currentScaleX}) rotate(${currentPitch}rad)`;

    scheduleNextFrame();
  }

  scheduleNextFrame();
})();