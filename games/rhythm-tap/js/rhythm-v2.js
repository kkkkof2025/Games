/**
 * Rhythm Tap V2 - Multi Track
 * 多轨道节奏：6轨道，长按音符，滑键
 */
(function createRhythmV2(global) {
  const COLORS = {
    bg: '#0a0f1a',
    track: '#1a2535',
    note: '#ff4081',
    holdNote: '#7c4dff',
    slideNote: '#00bcd4',
    perfect: '#76ff03',
    good: '#ffeb3b',
    miss: '#f44336',
    line: '#4fc3f7',
    text: '#e2e8f0'
  };

  const TRACK_COUNT = 6;
  const JUDGE_LINE_Y = 450;

  function createGame() {
    let canvas, ctx;
    let width, height, trackWidth;
    let notes, score, combo, maxCombo;
    let level, speed, isRunning, isPaused;
    let setHud, setStatus;
    let lastTime, spawnTimer, gameLoop;
    let hitEffects;
    let holdingTracks;

    function mount(options) {
      canvas = options.canvas;
      ctx = canvas.getContext('2d');
      setHud = options.setHud;
      setStatus = options.setStatus;

      width = canvas.width;
      height = canvas.height;
      trackWidth = width / TRACK_COUNT;

      reset();
      draw();
      setStatus('按A S D F J K键，支持长按和滑键！');
    }

    function reset() {
      notes = [];
      hitEffects = [];
      holdingTracks = new Set();
      score = 0;
      combo = 0;
      maxCombo = 0;
      level = 1;
      speed = 3.5;
      isRunning = false;
      isPaused = false;
      spawnTimer = 0;
      updateHud();
    }

    function updateHud() {
      setHud({ 
        score, 
        lives: combo,
        level, 
        state: isRunning ? (isPaused ? '暂停' : '游戏中') : '空闲' 
      });
    }

    function spawnNote() {
      const track = Math.floor(Math.random() * TRACK_COUNT);
      const type = Math.random();
      
      if (type < 0.7) {
        // 普通音符
        notes.push({
          x: track * trackWidth + trackWidth / 2,
          y: -30,
          track: track,
          type: 'normal',
          hit: false
        });
      } else if (type < 0.9) {
        // 长按音符
        notes.push({
          x: track * trackWidth + trackWidth / 2,
          y: -30,
          track: track,
          type: 'hold',
          length: 100 + Math.random() * 100,
          holdProgress: 0,
          hit: false
        });
      } else {
        // 滑键音符
        const direction = Math.random() < 0.5 ? -1 : 1;
        notes.push({
          x: track * trackWidth + trackWidth / 2,
          y: -30,
          track: track,
          type: 'slide',
          direction: direction,
          hit: false
        });
      }
    }

    function update(deltaTime) {
      if (isPaused) return;

      // 生成音符
      spawnTimer += deltaTime;
      const spawnInterval = Math.max(250, 700 - level * 40);
      if (spawnTimer >= spawnInterval) {
        spawnNote();
        spawnTimer = 0;
      }

      // 更新音符位置
      for (let i = notes.length - 1; i >= 0; i--) {
        const note = notes[i];
        if (!note.hit) {
          note.y += speed * (deltaTime / 16);
          
          // 长按音符处理
          if (note.type === 'hold' && holdingTracks.has(note.track) && 
              Math.abs(note.y - JUDGE_LINE_Y) < 60) {
            note.holdProgress += deltaTime / 16;
            if (note.holdProgress >= note.length / speed) {
              // 长按完成
              score += 150 * (1 + combo * 0.1);
              combo++;
              maxCombo = Math.max(maxCombo, combo);
              hitEffects.push({
                x: note.x,
                y: JUDGE_LINE_Y,
                type: 'perfect',
                life: 30
              });
              notes.splice(i, 1);
              continue;
            }
          }
          
          // 检查是否错过
          if (note.y > JUDGE_LINE_Y + 60) {
            hitEffects.push({
              x: note.x,
              y: JUDGE_LINE_Y,
              type: 'miss',
              life: 30
            });
            combo = 0;
            notes.splice(i, 1);
          }
        } else {
          note.y += speed * (deltaTime / 16) * 0.5;
          if (note.y > height + 50) {
            notes.splice(i, 1);
          }
        }
      }

      // 更新特效
      for (let i = hitEffects.length - 1; i >= 0; i--) {
        hitEffects[i].life--;
        if (hitEffects[i].life <= 0) {
          hitEffects.splice(i, 1);
        }
      }

      // 检查升级
      if (score > level * 1500) {
        level++;
        speed = Math.min(10, 3.5 + level * 0.6);
      }

      updateHud();
    }

    function draw() {
      // 背景
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      // 轨道
      for (let i = 0; i < TRACK_COUNT; i++) {
        ctx.fillStyle = i % 2 === 0 ? COLORS.track : '#1e2d42';
        ctx.fillRect(i * trackWidth, 0, trackWidth, height);
      }

      // 判定线
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, JUDGE_LINE_Y);
      ctx.lineTo(width, JUDGE_LINE_Y);
      ctx.stroke();

      // 判定区域
      ctx.fillStyle = 'rgba(79, 195, 247, 0.1)';
      ctx.fillRect(0, JUDGE_LINE_Y - 40, width, 80);

      // 音符
      for (const note of notes) {
        if (!note.hit) {
          if (note.type === 'normal') {
            ctx.fillStyle = COLORS.note;
            ctx.shadowColor = 'rgba(255, 64, 129, 0.5)';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.arc(note.x, note.y, 20, 0, Math.PI * 2);
            ctx.fill();
          } else if (note.type === 'hold') {
            // 长按音符
            ctx.fillStyle = COLORS.holdNote;
            ctx.shadowColor = 'rgba(124, 77, 255, 0.5)';
            ctx.shadowBlur = 15;
            ctx.fillRect(note.x - 15, note.y, 30, note.length);
            ctx.beginPath();
            ctx.arc(note.x, note.y, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // 进度条
            if (note.holdProgress > 0) {
              const progress = note.holdProgress / (note.length / speed);
              ctx.fillStyle = '#76ff03';
              ctx.fillRect(note.x - 12, note.y + 2, 24 * progress, note.length - 4);
            }
          } else if (note.type === 'slide') {
            // 滑键音符
            ctx.fillStyle = COLORS.slideNote;
            ctx.shadowColor = 'rgba(0, 188, 212, 0.5)';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            ctx.moveTo(note.x, note.y - 20);
            ctx.lineTo(note.x + note.direction * 15, note.y);
            ctx.lineTo(note.x, note.y + 20);
            ctx.closePath();
            ctx.fill();
          }
          ctx.shadowBlur = 0;
        }
      }

      // 按键提示
      const keys = ['A', 'S', 'D', 'F', 'J', 'K'];
      ctx.font = 'bold 18px Chakra Petch';
      ctx.textAlign = 'center';
      for (let i = 0; i < TRACK_COUNT; i++) {
        ctx.fillStyle = holdingTracks.has(i) ? '#4fc3f7' : '#64748b';
        ctx.fillText(keys[i], i * trackWidth + trackWidth / 2, height - 15);
      }

      // 特效
      for (const effect of hitEffects) {
        const alpha = effect.life / 30;
        if (effect.type === 'perfect') {
          ctx.fillStyle = `rgba(118, 255, 3, ${alpha})`;
        } else if (effect.type === 'good') {
          ctx.fillStyle = `rgba(255, 235, 59, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(244, 67, 54, ${alpha})`;
        }
        ctx.font = 'bold 22px Chakra Petch';
        ctx.textAlign = 'center';
        ctx.fillText(effect.type === 'perfect' ? '完美!' : effect.type === 'good' ? '不错' : '错过', effect.x, effect.y - 50 + (30 - effect.life));
      }

      // 连击显示
      if (combo > 5) {
        ctx.font = 'bold 28px Chakra Petch';
        ctx.fillStyle = '#ffeb3b';
        ctx.textAlign = 'right';
        ctx.fillText(combo + ' 连击!', width - 20, 50);
      }
    }

    function hitNote(track, isDown) {
      if (!isRunning || isPaused) return;

      if (isDown) {
        holdingTracks.add(track);
      } else {
        holdingTracks.delete(track);
      }

      if (!isDown) return;

      // 找到最近的未击中音符
      let closest = null;
      let closestDist = Infinity;

      for (const note of notes) {
        if (!note.hit && note.track === track) {
          const dist = Math.abs(note.y - JUDGE_LINE_Y);
          if (dist < closestDist) {
            closestDist = dist;
            closest = note;
          }
        }
      }

      if (closest && closestDist < 60) {
        if (closest.type === 'hold') {
          // 长按音符开始
          closest.hit = true;
          return;
        }
        
        closest.hit = true;
        
        let points, type;
        if (closestDist < 15) {
          points = 100;
          type = 'perfect';
        } else if (closestDist < 35) {
          points = 50;
          type = 'good';
        } else {
          points = 20;
          type = 'good';
        }

        score += points * (1 + combo * 0.1);
        combo++;
        maxCombo = Math.max(maxCombo, combo);

        hitEffects.push({
          x: closest.x,
          y: JUDGE_LINE_Y,
          type: type,
          life: 30
        });
      }
    }

    function gameLoopFn(timestamp) {
      if (!lastTime) lastTime = timestamp;
      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;

      update(deltaTime);
      draw();

      if (isRunning) {
        gameLoop = requestAnimationFrame(gameLoopFn);
      }
    }

    function start() {
      if (isRunning) return;
      reset();
      isRunning = true;
      lastTime = 0;
      updateHud();
      setStatus('跟随节奏点击！');
      gameLoop = requestAnimationFrame(gameLoopFn);
    }

    function togglePause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      setStatus(isPaused ? '已暂停' : '跟随节奏点击！');
      updateHud();
    }

    function restart() {
      cancelAnimationFrame(gameLoop);
      reset();
      draw();
      setStatus('按A S D F J K键，支持长按！');
    }

    function destroy() {
      cancelAnimationFrame(gameLoop);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    }

    function handleKeyDown(e) {
      const keyMap = { 'KeyA': 0, 'KeyS': 1, 'KeyD': 2, 'KeyF': 3, 'KeyJ': 4, 'KeyK': 5 };
      const track = keyMap[e.code];
      if (track !== undefined) {
        hitNote(track, true);
        e.preventDefault();
      }
    }

    function handleKeyUp(e) {
      const keyMap = { 'KeyA': 0, 'KeyS': 1, 'KeyD': 2, 'KeyF': 3, 'KeyJ': 4, 'KeyK': 5 };
      const track = keyMap[e.code];
      if (track !== undefined) {
        hitNote(track, false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return {
      mount,
      start,
      togglePause,
      restart,
      destroy
    };
  }

  global.RhythmArcade = global.RhythmArcade || {};
  global.RhythmArcade.createRhythmV2 = createGame;
})(window);
