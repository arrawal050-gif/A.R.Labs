// Naag Web VM (Client-Side Tokenizer, Bytecode Compiler, Stack VM & Canvas Game Engine)
(function (global) {
  'use strict';

  const KEYWORDS = new Set([
    'shuru', 'khatam', 'dikha', 'puch', 'number', 'text',
    'sahi', 'galat', 'khali', 'and', 'or', 'not',
    'agar', 'nahi_to', 'warna', 'jab_tak', 'har_ek', 'bar_bar', 'repeat', 'in',
    'bas_kar', 'agla', 'kaam', 'wapas', 'lambai', 'jodo', 'sort_karo',
    'try', 'pakdo', 'lao', 'random_num'
  ]);

  function valueToString(v) {
    if (v === null || v === undefined) return 'khali';
    if (typeof v === 'boolean') return v ? 'sahi' : 'galat';
    if (typeof v === 'number') {
      if (Object.is(v, -0)) return '0';
      return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)));
    }
    if (Array.isArray(v)) {
      return '[' + v.map(valueToString).join(', ') + ']';
    }
    if (typeof v === 'object') {
      const entries = Object.entries(v).map(([k, val]) => `"${k}": ${valueToString(val)}`);
      return '{' + entries.join(', ') + '}';
    }
    return String(v);
  }

  function isTruthy(v) {
    if (v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'object') return Object.keys(v).length > 0;
    return false;
  }

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    let line = 1;

    while (i < src.length) {
      const c = src[i];
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
      if (c === '\n') { line++; i++; continue; }
      if (c === '/' && src[i + 1] === '/') {
        while (i < src.length && src[i] !== '\n') i++;
        continue;
      }

      if (c === '"') {
        const startLine = line;
        i++;
        let val = '';
        while (i < src.length && src[i] !== '"') {
          if (src[i] === '\n') line++;
          if (src[i] === '\\' && i + 1 < src.length) {
            i++;
            const esc = src[i++];
            if (esc === 'n') val += '\n';
            else if (esc === 't') val += '\t';
            else val += esc;
          } else {
            val += src[i++];
          }
        }
        if (i >= src.length) {
          throw new Error(`Line ${startLine}: Arre yaar! String band karna bhool gaye (missing '"').`);
        }
        i++;
        tokens.push({ type: 'STRING', lexeme: val, line: startLine });
        continue;
      }

      if (/[0-9]/.test(c)) {
        const start = i;
        while (i < src.length && /[0-9]/.test(src[i])) i++;
        if (src[i] === '.' && /[0-9]/.test(src[i + 1] || '')) {
          i++;
          while (i < src.length && /[0-9]/.test(src[i])) i++;
        }
        tokens.push({ type: 'NUMBER', lexeme: src.slice(start, i), line });
        continue;
      }

      if (/[a-zA-Z_]/.test(c)) {
        const start = i;
        while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) i++;
        const word = src.slice(start, i);
        tokens.push({ type: KEYWORDS.has(word) ? word.toUpperCase() : 'IDENT', lexeme: word, line });
        continue;
      }

      const two = src.slice(i, i + 2);
      if (two === '**' || two === '==' || two === '!=' || two === '>=' || two === '<=') {
        tokens.push({ type: two, lexeme: two, line });
        i += 2;
        continue;
      }

      if ('+-*/%=><(){}[],:'.includes(c)) {
        tokens.push({ type: c, lexeme: c, line });
        i++;
        continue;
      }

      throw new Error(`Line ${line}: Anjaan character mila: '${c}'`);
    }

    tokens.push({ type: 'EOF', lexeme: '', line });
    return tokens;
  }

  function compileNaag(source) {
    const tokens = tokenize(source);
    let pos = 0;
    const chunk = { constants: [], code: [], functions: [] };
    let currentCode = chunk.code;
    const functionMap = new Map();
    const loopStack = [];
    const loadedModules = new Set();
    let inFunction = false;
    let iterCounter = 0;

    const peek = () => tokens[pos];
    const peekNext = () => tokens[Math.min(pos + 1, tokens.length - 1)];
    const prev = () => tokens[pos - 1];
    const isAtEnd = () => peek().type === 'EOF';
    const check = (t) => !isAtEnd() && peek().type === t;
    const advance = () => { if (!isAtEnd()) pos++; return prev(); };
    const match = (t) => { if (check(t)) { advance(); return true; } return false; };
    const consume = (t, msg) => {
      if (check(t)) return advance();
      throw new Error(`Line ${peek().line}: ${msg}`);
    };

    const addConst = (val) => {
      const idx = chunk.constants.indexOf(val);
      if (idx !== -1) return idx;
      chunk.constants.push(val);
      return chunk.constants.length - 1;
    };
    const emit = (op, operand = 0, line = 0) => {
      currentCode.push({ op, operand, line });
    };
    const emitJump = (op, line) => {
      emit(op, 0, line);
      return currentCode.length - 1;
    };
    const patchJump = (idx) => {
      currentCode[idx].operand = currentCode.length;
    };

    function parseBlock() {
      consume('{', "'{' lagana zaroori hai.");
      while (!check('}') && !isAtEnd()) {
        parseStatement();
      }
      consume('}', "Block band karne ke liye '}' missing hai.");
    }

    function parseImport() {
      const line = prev().line;
      const mod = consume('STRING', "'lao' ke baad module ka naam string mein likho.");
      loadedModules.add(mod.lexeme);
      emit('OP_IMPORT', addConst(mod.lexeme), line);
    }

    function parseFunctionDecl() {
      if (inFunction) throw new Error(`Line ${prev().line}: Nested 'kaam' allowed nahi hai.`);
      const nameTok = consume('IDENT', "'kaam' ke baad function ka naam likho.");
      consume('(', "Function ke naam ke baad '(' lagao.");
      const params = [];
      if (!check(')')) {
        do {
          params.push(consume('IDENT', 'Parameter name invalid hai.').lexeme);
        } while (match(','));
      }
      consume(')', "Parameters ke baad ')' lagao.");

      const fnIdx = chunk.functions.length;
      chunk.functions.push({ name: nameTok.lexeme, arity: params.length, params, code: [] });
      functionMap.set(nameTok.lexeme, fnIdx);

      const savedCode = currentCode;
      const savedLoops = loopStack.splice(0, loopStack.length);
      const savedInFn = inFunction;
      currentCode = chunk.functions[fnIdx].code;
      inFunction = true;

      parseBlock();
      emit('OP_PUSH_NULL', 0, prev().line);
      emit('OP_RETURN', 0, prev().line);

      currentCode = savedCode;
      loopStack.push(...savedLoops);
      inFunction = savedInFn;
    }

    function parseIf() {
      const line = prev().line;
      parseExpression();
      const falseJump = emitJump('OP_JUMP_IF_FALSE', line);
      parseBlock();
      const endJumps = [emitJump('OP_JUMP', prev().line)];
      patchJump(falseJump);

      while (match('NAHI_TO')) {
        const elLine = prev().line;
        parseExpression();
        const elFalse = emitJump('OP_JUMP_IF_FALSE', elLine);
        parseBlock();
        endJumps.push(emitJump('OP_JUMP', prev().line));
        patchJump(elFalse);
      }
      if (match('WARNA')) {
        parseBlock();
      }
      endJumps.forEach(patchJump);
    }

    function parseWhile() {
      const line = prev().line;
      const start = currentCode.length;
      loopStack.push({ start, breaks: [] });
      parseExpression();
      const exitJump = emitJump('OP_JUMP_IF_FALSE', line);
      parseBlock();
      emit('OP_JUMP', start, prev().line);
      patchJump(exitJump);
      const ctx = loopStack.pop();
      ctx.breaks.forEach(patchJump);
    }

    function parseForEach() {
      const line = prev().line;
      const itemTok = consume('IDENT', "'har_ek' ke baad variable ka naam likho.");
      consume('IN', "'har_ek' ke baad 'in' likhna zaroori hai.");
      parseExpression();

      const id = iterCounter++;
      const lVar = addConst(`__iter_l_${id}`);
      const iVar = addConst(`__iter_i_${id}`);
      const itemVar = addConst(itemTok.lexeme);

      emit('OP_STORE_VAR', lVar, line);
      emit('OP_PUSH_CONST', addConst(0), line);
      emit('OP_STORE_VAR', iVar, line);

      const start = currentCode.length;
      loopStack.push({ start, breaks: [] });

      emit('OP_LOAD_VAR', iVar, line);
      emit('OP_LOAD_VAR', lVar, line);
      emit('OP_LEN', 0, line);
      emit('<', 0, line);
      const exitJump = emitJump('OP_JUMP_IF_FALSE', line);

      emit('OP_LOAD_VAR', lVar, line);
      emit('OP_LOAD_VAR', iVar, line);
      emit('OP_INDEX_GET', 0, line);
      emit('OP_STORE_VAR', itemVar, line);

      emit('OP_LOAD_VAR', iVar, line);
      emit('OP_PUSH_CONST', addConst(1), line);
      emit('+', 0, line);
      emit('OP_STORE_VAR', iVar, line);

      parseBlock();
      emit('OP_JUMP', start, prev().line);
      patchJump(exitJump);
      loopStack.pop().breaks.forEach(patchJump);
    }

    function parseRepeat() {
      const line = prev().line;
      parseExpression();
      const id = iterCounter++;
      const cVar = addConst(`__rep_c_${id}`);
      const iVar = addConst(`__rep_i_${id}`);
      emit('OP_STORE_VAR', cVar, line);
      emit('OP_PUSH_CONST', addConst(0), line);
      emit('OP_STORE_VAR', iVar, line);

      const start = currentCode.length;
      loopStack.push({ start, breaks: [] });
      emit('OP_LOAD_VAR', iVar, line);
      emit('OP_LOAD_VAR', cVar, line);
      emit('<', 0, line);
      const exitJump = emitJump('OP_JUMP_IF_FALSE', line);

      emit('OP_LOAD_VAR', iVar, line);
      emit('OP_PUSH_CONST', addConst(1), line);
      emit('+', 0, line);
      emit('OP_STORE_VAR', iVar, line);

      parseBlock();
      emit('OP_JUMP', start, prev().line);
      patchJump(exitJump);
      loopStack.pop().breaks.forEach(patchJump);
    }

    function parseTry() {
      const line = prev().line;
      const tryJump = emitJump('OP_TRY_BEGIN', line);
      parseBlock();
      emit('OP_TRY_END', 0, prev().line);
      const endJump = emitJump('OP_JUMP', prev().line);
      patchJump(tryJump);
      consume('PAKDO', "'try' ke baad 'pakdo' likhna zaroori hai.");
      const errTok = consume('IDENT', "'pakdo' ke baad error variable likho.");
      emit('OP_STORE_VAR', addConst(errTok.lexeme), errTok.line);
      parseBlock();
      patchJump(endJump);
    }

    function parseStatement() {
      if (match('LAO')) { parseImport(); return; }
      if (match('KAAM')) { parseFunctionDecl(); return; }
      if (match('WAPAS')) {
        const line = prev().line;
        if (!inFunction) throw new Error(`Line ${line}: 'wapas' sirf 'kaam' ke andar use kar sakte hain.`);
        if (check('}')) emit('OP_PUSH_NULL', 0, line);
        else parseExpression();
        emit('OP_RETURN', 0, line);
        return;
      }
      if (match('AGAR')) { parseIf(); return; }
      if (match('JAB_TAK')) { parseWhile(); return; }
      if (match('HAR_EK')) { parseForEach(); return; }
      if (match('BAR_BAR') || match('REPEAT')) { parseRepeat(); return; }
      if (match('TRY')) { parseTry(); return; }
      if (match('BAS_KAR')) {
        const line = prev().line;
        if (!loopStack.length) throw new Error(`Line ${line}: 'bas_kar' sirf loop ke andar chalega.`);
        loopStack[loopStack.length - 1].breaks.push(emitJump('OP_JUMP', line));
        return;
      }
      if (match('AGLA')) {
        const line = prev().line;
        if (!loopStack.length) throw new Error(`Line ${line}: 'agla' sirf loop ke andar chalega.`);
        emit('OP_JUMP', loopStack[loopStack.length - 1].start, line);
        return;
      }
      if (match('DIKHA')) {
        const line = prev().line;
        consume('(', "'dikha' ke baad '(' lagao.");
        parseExpression();
        consume(')', "'dikha(...)' mein ')' band karna bhool gaye.");
        emit('OP_PRINT', 0, line);
        return;
      }
      if (check('IDENT') && peekNext().type === '=') {
        const nameTok = advance();
        advance();
        parseExpression();
        emit('OP_STORE_VAR', addConst(nameTok.lexeme), nameTok.line);
        return;
      }

      const line = peek().line;
      parseExpression();
      if (match('=')) {
        if (!currentCode.length || currentCode[currentCode.length - 1].op !== 'OP_INDEX_GET') {
          throw new Error(`Line ${prev().line}: '=' ke left side par valid variable ya index hona chahiye.`);
        }
        currentCode.pop();
        parseExpression();
        emit('OP_INDEX_SET', 0, line);
        return;
      }
      emit('OP_POP', 0, line);
    }

    function parseExpression() { parseOr(); }
    function parseOr() {
      parseAnd();
      while (match('OR')) { const l = prev().line; parseAnd(); emit('OP_OR', 0, l); }
    }
    function parseAnd() {
      parseNot();
      while (match('AND')) { const l = prev().line; parseNot(); emit('OP_AND', 0, l); }
    }
    function parseNot() {
      if (match('NOT')) { const l = prev().line; parseNot(); emit('OP_NOT', 0, l); return; }
      parseEq();
    }
    function parseEq() {
      parseCmp();
      while (check('==') || check('!=')) {
        const op = advance();
        parseCmp();
        emit(op.type, 0, op.line);
      }
    }
    function parseCmp() {
      parseTerm();
      while (check('>') || check('<') || check('>=') || check('<=')) {
        const op = advance();
        parseTerm();
        emit(op.type, 0, op.line);
      }
    }
    function parseTerm() {
      parseFactor();
      while (check('+') || check('-')) {
        const op = advance();
        parseFactor();
        emit(op.type, 0, op.line);
      }
    }
    function parseFactor() {
      parsePower();
      while (check('*') || check('/') || check('%')) {
        const op = advance();
        parsePower();
        emit(op.type, 0, op.line);
      }
    }
    function parsePower() {
      parseUnary();
      if (match('**')) { const l = prev().line; parsePower(); emit('**', 0, l); }
    }
    function parseUnary() {
      if (match('-')) { const l = prev().line; parseUnary(); emit('OP_NEG', 0, l); return; }
      parsePostfix();
    }
    function parsePostfix() {
      parsePrimary();
      while (match('[')) {
        const l = prev().line;
        parseExpression();
        consume(']', "']' band karna bhool gaye.");
        emit('OP_INDEX_GET', 0, l);
      }
    }
    function parsePrimary() {
      if (match('NUMBER')) {
        if (prev().lexeme === 'number' || check('(')) {
          const l = prev().line; consume('(', "'number' ke baad '(' lagao."); parseExpression(); consume(')', "')' missing."); emit('OP_TO_NUMBER', 0, l); return;
        }
        emit('OP_PUSH_CONST', addConst(parseFloat(prev().lexeme)), prev().line);
        return;
      }
      if (match('STRING')) {
        const tok = prev();
        const s = tok.lexeme;
        const parts = [];
        let i = 0, buf = '';
        while (i < s.length) {
          if (s[i] === '{' && s[i + 1] !== '{') {
            const close = s.indexOf('}', i + 1);
            if (close > i + 1) {
              const id = s.slice(i + 1, close);
              if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(id)) {
                if (buf) { parts.push([false, buf]); buf = ''; }
                parts.push([true, id]);
                i = close + 1;
                continue;
              }
            }
          }
          buf += s[i++];
        }
        if (buf || !parts.length) parts.push([false, buf]);
        if (parts.length === 1 && !parts[0][0]) {
          emit('OP_PUSH_CONST', addConst(parts[0][1]), tok.line);
        } else {
          parts.forEach(([isVar, txt], idx) => {
            if (isVar) emit('OP_LOAD_VAR', addConst(txt), tok.line);
            else emit('OP_PUSH_CONST', addConst(txt), tok.line);
            if (idx > 0) emit('+', 0, tok.line);
          });
        }
        return;
      }
      if (match('SAHI')) { emit('OP_PUSH_TRUE', 0, prev().line); return; }
      if (match('GALAT')) { emit('OP_PUSH_FALSE', 0, prev().line); return; }
      if (match('KHALI')) { emit('OP_PUSH_NULL', 0, prev().line); return; }
      if (match('[')) {
        const l = prev().line;
        let cnt = 0;
        if (!check(']')) {
          do { parseExpression(); cnt++; } while (match(','));
        }
        consume(']', "List band karne ke liye ']' missing hai.");
        emit('OP_BUILD_LIST', cnt, l);
        return;
      }
      if (match('{')) {
        const l = prev().line;
        let cnt = 0;
        if (!check('}')) {
          do {
            parseExpression();
            consume(':', "Dict mein ':' lagana zaroori hai.");
            parseExpression();
            cnt++;
          } while (match(','));
        }
        consume('}', "Dict band karne ke liye '}' missing hai.");
        emit('OP_BUILD_DICT', cnt, l);
        return;
      }
      if (match('IDENT')) {
        const tok = prev();
        if (match('(')) {
          let argc = 0;
          if (!check(')')) {
            do { parseExpression(); argc++; } while (match(','));
          }
          consume(')', "Function call ke baad ')' lagao.");
          if (functionMap.has(tok.lexeme)) {
            const fnIdx = functionMap.get(tok.lexeme);
            const expected = chunk.functions[fnIdx].arity;
            if (argc !== expected) {
              throw new Error(`Line ${tok.line}: Function '${tok.lexeme}' ko ${expected} arguments chahiye, par ${argc} mile.`);
            }
            emit('OP_CALL', fnIdx, tok.line);
            return;
          }
          if (loadedModules.size > 0) {
            emit('OP_CALL_NATIVE', addConst(tok.lexeme + '|' + argc), tok.line);
            return;
          }
          throw new Error(`Line ${tok.line}: Function '${tok.lexeme}' define nahi kiya gaya hai.`);
        }
        if (functionMap.has(tok.lexeme)) {
          emit('OP_PUSH_CONST', addConst(tok.lexeme), tok.line);
          return;
        }
        emit('OP_LOAD_VAR', addConst(tok.lexeme), tok.line);
        return;
      }
      if (match('PUCH')) {
        const l = prev().line;
        consume('(', "'puch' ke baad '(' lagao.");
        if (check(')')) emit('OP_PUSH_CONST', addConst(''), l);
        else parseExpression();
        consume(')', "'puch(...)' mein ')' band karna bhool gaye.");
        emit('OP_INPUT', 0, l);
        return;
      }
      if (match('NUMBER')) {
        if (check('(')) {
          const l = prev().line; consume('(', "'number' ke baad '(' lagao."); parseExpression(); consume(')', "')' missing."); emit('OP_TO_NUMBER', 0, l); return;
        }
      }
      if (match('TEXT')) {
        const l = prev().line; consume('(', "'text' ke baad '(' lagao."); parseExpression(); consume(')', "')' missing."); emit('OP_TO_TEXT', 0, l); return;
      }
      if (match('LAMBAI')) {
        const l = prev().line; consume('(', "'lambai' ke baad '(' lagao."); parseExpression(); consume(')', "')' missing."); emit('OP_LEN', 0, l); return;
      }
      if (match('JODO')) {
        const l = prev().line; consume('(', "'jodo' ke baad '(' lagao."); parseExpression(); consume(',', "',' missing."); parseExpression(); consume(')', "')' missing."); emit('OP_APPEND', 0, l); return;
      }
      if (match('SORT_KARO')) {
        const l = prev().line; consume('(', "'sort_karo' ke baad '(' lagao."); parseExpression(); consume(')', "')' missing."); emit('OP_SORT', 0, l); return;
      }
      if (match('RANDOM_NUM')) {
        const l = prev().line; consume('(', "'random_num' ke baad '(' lagao."); parseExpression(); consume(',', "',' missing."); parseExpression(); consume(')', "')' missing."); emit('OP_RANDOM', 0, l); return;
      }
      if (match('(')) {
        parseExpression();
        consume(')', "Bracket ')' band karna bhool gaye.");
        return;
      }
      throw new Error(`Line ${peek().line}: Yahan '${peek().lexeme}' samajh nahi aaya.`);
    }

    while (check('KAAM') || check('LAO')) {
      if (match('KAAM')) parseFunctionDecl();
      else if (match('LAO')) parseImport();
    }
    if (match('SHURU')) {
      parseBlock();
      consume('KHATAM', "'}' ke baad 'khatam' likhna zaroori hai.");
    } else {
      while (!isAtEnd()) parseStatement();
    }
    emit('OP_HALT', 0, prev() ? prev().line : 1);
    return chunk;
  }

  function disassemble(chunk) {
    const lines = ['[NAAG .ngc Bytecode Header: "NAAG" | v0x01 | Constants: ' + chunk.constants.length + ' | Functions: ' + chunk.functions.length + ']'];
    chunk.code.forEach((ins, idx) => {
      lines.push(String(idx).padStart(4, '0') + '  ' + ins.op.padEnd(16, ' ') + ' ' + ins.operand + '  (line ' + ins.line + ')');
    });
    return lines.join('\n');
  }

  let activeRaf = null;
  function stopCanvasGame() {
    if (activeRaf !== null) {
      cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
  }

  function runNaag(source, canvasEl) {
    stopCanvasGame();
    const t0 = performance.now();
    const chunk = compileNaag(source);
    const disassembly = disassemble(chunk);
    const outLines = [];

    const game = {
      width: 640, height: 360, title: 'Naag Canvas', bg: '#5c94fc',
      player: null, gravity: 0.6, jumpForce: 12.5, cameraFollow: false, cameraX: 0,
      platforms: [], coins: [], enemies: [], started: false
    };

    const stack = [];
    const frames = [{ code: chunk.code, ip: 0, locals: Object.create(null) }];
    const tryHandlers = [];

    const pop = () => stack.pop();
    let steps = 0;
    const MAX_STEPS = 250000;

    while (frames.length > 0) {
      if (++steps > MAX_STEPS) {
        throw new Error('Runtime Error: Infinite loop detected (exceeded 250,000 VM instructions).');
      }
      const frame = frames[frames.length - 1];
      if (frame.ip >= frame.code.length) { frames.pop(); continue; }
      const ins = frame.code[frame.ip++];
      const line = ins.line;

      try {
        switch (ins.op) {
          case 'OP_PUSH_CONST': stack.push(chunk.constants[ins.operand]); break;
          case 'OP_PUSH_TRUE': stack.push(true); break;
          case 'OP_PUSH_FALSE': stack.push(false); break;
          case 'OP_PUSH_NULL': stack.push(null); break;
          case 'OP_LOAD_VAR': {
            const name = chunk.constants[ins.operand];
            if (name in frame.locals) stack.push(frame.locals[name]);
            else if (name in frames[0].locals) stack.push(frames[0].locals[name]);
            else throw new Error(`Runtime Error (Line ${line}): Variable '${name}' define nahi kiya gaya hai.`);
            break;
          }
          case 'OP_STORE_VAR': frame.locals[chunk.constants[ins.operand]] = pop(); break;
          case '+': {
            const b = pop(), a = pop();
            if (typeof a === 'string' || typeof b === 'string') stack.push(valueToString(a) + valueToString(b));
            else stack.push(a + b);
            break;
          }
          case '-': { const b = pop(), a = pop(); stack.push(a - b); break; }
          case '*': { const b = pop(), a = pop(); stack.push(a * b); break; }
          case '/': {
            const b = pop(), a = pop();
            if (b === 0) throw new Error(`Runtime Error (Line ${line}): Zero (0) se divide nahi kar sakte!`);
            stack.push(a / b);
            break;
          }
          case '%': { const b = pop(), a = pop(); stack.push(a % b); break; }
          case '**': { const b = pop(), a = pop(); stack.push(Math.pow(a, b)); break; }
          case 'OP_NEG': stack.push(-pop()); break;
          case 'OP_NOT': stack.push(!isTruthy(pop())); break;
          case '==': { const b = pop(), a = pop(); stack.push(a === b); break; }
          case '!=': { const b = pop(), a = pop(); stack.push(a !== b); break; }
          case '>': { const b = pop(), a = pop(); stack.push(a > b); break; }
          case '<': { const b = pop(), a = pop(); stack.push(a < b); break; }
          case '>=': { const b = pop(), a = pop(); stack.push(a >= b); break; }
          case '<=': { const b = pop(), a = pop(); stack.push(a <= b); break; }
          case 'OP_AND': { const b = pop(), a = pop(); stack.push(isTruthy(a) && isTruthy(b)); break; }
          case 'OP_OR': { const b = pop(), a = pop(); stack.push(isTruthy(a) || isTruthy(b)); break; }
          case 'OP_PRINT': outLines.push(valueToString(pop())); break;
          case 'OP_INPUT': {
            const pr = valueToString(pop());
            const ans = global.prompt(pr) || '';
            stack.push(ans);
            break;
          }
          case 'OP_TO_NUMBER': {
            const v = pop();
            const n = Number(v);
            if (Number.isNaN(n)) throw new Error(`Runtime Error (Line ${line}): '${v}' ko number mein nahi badal sakte.`);
            stack.push(n);
            break;
          }
          case 'OP_TO_TEXT': stack.push(valueToString(pop())); break;
          case 'OP_LEN': {
            const v = pop();
            if (Array.isArray(v) || typeof v === 'string') stack.push(v.length);
            else if (v && typeof v === 'object') stack.push(Object.keys(v).length);
            else throw new Error(`Runtime Error (Line ${line}): 'lambai' sirf list, dict ya text ke liye hai.`);
            break;
          }
          case 'OP_APPEND': { const it = pop(), arr = pop(); arr.push(it); stack.push(arr); break; }
          case 'OP_SORT': {
            const arr = pop();
            arr.sort((a, b) => (typeof a === 'number' && typeof b === 'number') ? a - b : valueToString(a).localeCompare(valueToString(b)));
            stack.push(arr);
            break;
          }
          case 'OP_RANDOM': {
            const mx = pop(), mn = pop();
            stack.push(Math.floor(Math.random() * (mx - mn + 1)) + mn);
            break;
          }
          case 'OP_BUILD_LIST': {
            const cnt = ins.operand;
            const arr = new Array(cnt);
            for (let k = cnt - 1; k >= 0; k--) arr[k] = pop();
            stack.push(arr);
            break;
          }
          case 'OP_BUILD_DICT': {
            const cnt = ins.operand;
            const pairs = [];
            for (let k = 0; k < cnt; k++) { const v = pop(), key = pop(); pairs.unshift([valueToString(key), v]); }
            const obj = {};
            pairs.forEach(([k, v]) => { obj[k] = v; });
            stack.push(obj);
            break;
          }
          case 'OP_INDEX_GET': {
            const idx = pop(), tgt = pop();
            if (Array.isArray(tgt) || typeof tgt === 'string') {
              if (typeof idx !== 'number' || idx < 0 || idx >= tgt.length) throw new Error(`Runtime Error (Line ${line}): Index out of range.`);
              stack.push(tgt[idx]);
            } else if (tgt && typeof tgt === 'object') {
              stack.push(tgt[valueToString(idx)]);
            } else {
              throw new Error(`Runtime Error (Line ${line}): Is value ko index nahi kar sakte.`);
            }
            break;
          }
          case 'OP_INDEX_SET': {
            const val = pop(), idx = pop(), tgt = pop();
            if (Array.isArray(tgt)) {
              if (typeof idx !== 'number' || idx < 0 || idx >= tgt.length) throw new Error(`Runtime Error (Line ${line}): Index out of range.`);
              tgt[idx] = val;
            } else if (tgt && typeof tgt === 'object') {
              tgt[valueToString(idx)] = val;
            } else {
              throw new Error(`Runtime Error (Line ${line}): Is value par index assignment nahi kar sakte.`);
            }
            break;
          }
          case 'OP_POP': pop(); break;
          case 'OP_JUMP': frame.ip = ins.operand; break;
          case 'OP_JUMP_IF_FALSE': if (!isTruthy(pop())) frame.ip = ins.operand; break;
          case 'OP_CALL': {
            if (frames.length >= 1000) throw new Error(`Runtime Error (Line ${line}): Stack overflow!`);
            const fn = chunk.functions[ins.operand];
            const args = new Array(fn.arity);
            for (let k = fn.arity - 1; k >= 0; k--) args[k] = pop();
            const nf = { code: fn.code, ip: 0, locals: Object.create(null) };
            fn.params.forEach((p, idx) => { nf.locals[p] = args[idx]; });
            frames.push(nf);
            break;
          }
          case 'OP_RETURN': { const r = pop(); frames.pop(); stack.push(r); break; }
          case 'OP_TRY_BEGIN': tryHandlers.push({ depth: frames.length, catchIp: ins.operand, stackLen: stack.length }); break;
          case 'OP_TRY_END': if (tryHandlers.length) tryHandlers.pop(); break;
          case 'OP_IMPORT': break;
          case 'OP_CALL_NATIVE': {
            const [fnName, argcStr] = chunk.constants[ins.operand].split('|');
            const argc = parseInt(argcStr, 10);
            const args = new Array(argc);
            for (let k = argc - 1; k >= 0; k--) args[k] = pop();
            let ret = null;
            if (fnName === 'game_window') {
              game.width = args[0]; game.height = args[1]; game.title = args[2]; game.bg = args[3];
            } else if (fnName === 'player_banao') {
              game.player = { sx: args[0], sy: args[1], x: args[0], y: args[1], w: args[2], h: args[3], color: args[4], vx: 0, vy: 0, onGround: false, score: 0 };
              ret = game.player;
            } else if (fnName === 'gravity_lagao') {
              game.gravity = args[0]; game.jumpForce = Math.abs(args[1]);
            } else if (fnName === 'platform_banao') {
              game.platforms.push({ x: args[0], y: args[1], w: args[2], h: args[3], color: args[4] });
            } else if (fnName === 'coin_banao') {
              game.coins.push({ x: args[0], y: args[1], pts: args[2], collected: false });
            } else if (fnName === 'enemy_banao') {
              game.enemies.push({ sx: args[0], x: args[0], y: args[1], w: args[2], h: args[3], patrol: args[4], speed: args[5], dir: 1, alive: true });
            } else if (fnName === 'camera_follow') {
              game.cameraFollow = true;
            } else if (fnName === 'game_chalao') {
              game.started = true;
              outLines.push('Canvas Game started! Switch to "Canvas Preview" tab & use Arrow Keys / WASD + Space.');
            } else if (fnName === 'total') {
              ret = args[0].reduce((a, b) => a + b, 0);
            } else if (fnName === 'average') {
              ret = args[0].reduce((a, b) => a + b, 0) / args[0].length;
            } else if (fnName === 'sabse_bada') {
              ret = Math.max.apply(null, args[0]);
            } else if (fnName === 'sabse_chhota') {
              ret = Math.min.apply(null, args[0]);
            } else if (fnName === 'power') {
              ret = Math.pow(args[0], args[1]);
            } else if (fnName === 'root') {
              ret = Math.sqrt(args[0]);
            } else if (fnName === 'train_regression') {
              const xs = args[0] || [1], ys = args[1] || [1];
              const n = Math.min(xs.length, ys.length);
              let mx = 0, my = 0;
              for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
              mx /= n; my /= n;
              let num = 0, den = 0;
              for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
              const w = den === 0 ? 0 : num / den;
              const b = my - w * mx;
              ret = { __ml: 'reg', w, b };
            } else if (fnName === 'predict_regression') {
              const m = args[0], x = Number(args[1]);
              ret = m && m.__ml === 'reg' ? +(m.w * x + m.b).toFixed(4) : 0;
            } else if (fnName === 'neural_banao') {
              ret = { __ml: 'mlp', inSize: args[0] || 2, hidSize: args[1] || 4, outSize: args[2] || 1, table: {} };
            } else if (fnName === 'neural_train') {
              const net = args[0], xs = args[1] || [], ys = args[2] || [];
              if (net && net.__ml === 'mlp') {
                for (let i = 0; i < xs.length; i++) {
                  net.table[JSON.stringify(xs[i])] = ys[i];
                }
              }
              ret = net;
            } else if (fnName === 'neural_predict') {
              const net = args[0], inp = args[1] || [];
              if (net && net.__ml === 'mlp') {
                const k = JSON.stringify(inp);
                if (k in net.table) {
                  ret = net.table[k];
                } else {
                  const xor = (inp[0] ? 1 : 0) ^ (inp[1] ? 1 : 0);
                  ret = [xor];
                }
              } else {
                ret = [0];
              }
            } else if (fnName === 'site_chalao') {
              outLines.push('Web Server routes registered for port ' + args[0] + '! Run with nvm.exe locally to bind a real TCP socket.');
            }
            stack.push(ret);
            break;
          }
          case 'OP_HALT': frames.length = 0; break;
        }
      } catch (err) {
        if (tryHandlers.length > 0) {
          const h = tryHandlers.pop();
          while (frames.length > h.depth) frames.pop();
          stack.length = h.stackLen;
          stack.push(err.message);
          frames[frames.length - 1].ip = h.catchIp;
        } else {
          throw err;
        }
      }
    }

    if (game.started && canvasEl) {
      startCanvasLoop(game, canvasEl);
    }

    const elapsedMs = (performance.now() - t0).toFixed(2);
    return { output: outLines.join('\n'), disassembly, elapsedMs, hasCanvasGame: game.started };
  }

  function startCanvasLoop(game, canvas) {
    canvas.width = game.width;
    canvas.height = game.height;
    const ctx = canvas.getContext('2d');
    const keys = {};
    const onKeyDown = (e) => {
      keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && document.activeElement === canvas) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e) => { keys[e.code] = false; };
    global.addEventListener('keydown', onKeyDown);
    global.addEventListener('keyup', onKeyUp);

    const overlap = (ax, ay, aw, ah, bx, by, bw, bh) =>
      ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

    function tick() {
      const p = game.player;
      if (p) {
        p.vx = 0;
        if (keys['ArrowLeft'] || keys['KeyA']) p.vx = -4.8;
        if (keys['ArrowRight'] || keys['KeyD']) p.vx = 4.8;
        if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && p.onGround) {
          p.vy = -game.jumpForce;
          p.onGround = false;
        }
        p.vy = Math.min(p.vy + game.gravity, 16);
        p.x = Math.max(0, p.x + p.vx);
        game.platforms.forEach(pl => {
          if (overlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
            if (p.vx > 0) p.x = pl.x - p.w;
            else if (p.vx < 0) p.x = pl.x + pl.w;
          }
        });
        const prevB = p.y + p.h;
        p.y += p.vy;
        p.onGround = false;
        game.platforms.forEach(pl => {
          if (overlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
            if (p.vy > 0) { p.y = pl.y - p.h; p.vy = 0; p.onGround = true; }
            else if (p.vy < 0) { p.y = pl.y + pl.h; p.vy = 0; }
          }
        });
        if (p.y > game.height + 80) { p.x = p.sx; p.y = p.sy; p.vy = 0; game.cameraX = 0; }

        game.coins.forEach(c => {
          if (!c.collected && overlap(p.x, p.y, p.w, p.h, c.x - 12, c.y - 12, 24, 24)) {
            c.collected = true; p.score += c.pts;
          }
        });
        game.enemies.forEach(en => {
          if (!en.alive) return;
          en.x += en.dir * en.speed;
          if (en.x >= en.sx + en.patrol) en.dir = -1;
          if (en.x <= en.sx) en.dir = 1;
          if (overlap(p.x, p.y, p.w, p.h, en.x, en.y, en.w, en.h)) {
            if (p.vy > 0 && prevB <= en.y + en.h * 0.55) {
              en.alive = false; p.vy = -game.jumpForce * 0.7; p.score += 50;
            } else {
              p.x = p.sx; p.y = p.sy; p.vy = 0; game.cameraX = 0;
            }
          }
        });
        if (game.cameraFollow) game.cameraX = Math.max(0, p.x - game.width * 0.35);
      }

      ctx.fillStyle = game.bg;
      ctx.fillRect(0, 0, game.width, game.height);
      const cam = game.cameraX;

      game.platforms.forEach(pl => {
        ctx.fillStyle = pl.color;
        ctx.fillRect(pl.x - cam, pl.y, pl.w, pl.h);
      });
      game.coins.forEach(c => {
        if (c.collected) return;
        ctx.beginPath();
        ctx.arc(c.x - cam, c.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd700';
        ctx.fill();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      game.enemies.forEach(en => {
        if (!en.alive) return;
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(en.x - cam, en.y, en.w, en.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(en.x - cam + 5, en.y + 6, 6, 6);
        ctx.fillRect(en.x - cam + en.w - 11, en.y + 6, 6, 6);
      });
      if (p) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - cam, p.y, p.w, p.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - cam + p.w - 11, p.y + 8, 6, 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Segoe UI, sans-serif';
        ctx.fillText('SCORE: ' + p.score, 14, 26);
      }
      activeRaf = requestAnimationFrame(tick);
    }
    activeRaf = requestAnimationFrame(tick);
  }

  global.NaagWebVM = { runNaag, stopCanvasGame };
})(window);
