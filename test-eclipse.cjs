// node test-eclipse.cjs
const assert = require('node:assert/strict')
const D = require('./rules.js')

function arena(diff) {
  const g = D.create(2, 100, 0, Array.from({length: 12}, (_, i) => i), diff)
  g.max++
  g.hp = g.max
  g.room = 199
  g.bag = [4, 0, 5]
  g.relics = D.relics.map((_, i) => i)
  D.loadRoom(g)
  return g
}

function hiddenFight(diff) {
  const g = arena(diff)
  const king = g.units[1]
  king.open = 1
  king.armor = [0, 0]
  king.hp = Math.floor(king.maxHP / 5)
  g.royal.wave = 3
  g.units = g.units.slice(0, 4)
  g.units[2].k = g.units[3].k = 'e'
  D.step(g,'x')
  assert.equal(g.phase,'ritual')
  assert.equal(D.step(g,'u'), null)
  assert.equal(D.applyItem(g,1), null)
  assert(D.ascend(g))
  assert(!D.ascend(g))
  return g
}

for (const diff of [0, 1, 2]) for (const rage of [false, true]) {
  const g = hiddenFight(diff)
  const boss = g.units[1]
  if (rage) boss.hp = Math.floor(boss.maxHP * .4)
  g.shield = 1000
  // Keep this probe independent of intervening summons or player displacement.
  g.royal.calls = 4
  let melee = 0, last = -100, ranged = 0, blinks = 0
  for (let i = 0; i < 60; i++) {
    const turn = D.step(g, 'x')
    for (const event of turn.events) {
      if (event.type === 'warp') blinks++
      if (!event.judgeSkill) continue
      if (boss.style === 'bow') { ranged++; continue }
      assert(g.local - last >= 2, 'successive melee attacks')
      last = g.local
      melee++
    }
  }
  assert(melee && ranged && blinks)
  console.log({diff,rage,melee,ranged,blinks})
  const duel = hiddenFight(diff)
  const b = duel.units[1]
  b.style = 'shield'
  b.shield = 1
  b.restUntil = 0
  b.nextBlink = 100
  if (rage) b.hp = 1
  D.plan(duel)
  assert(b.act.skill.includes('重盾'))
  D.step(duel, 'x')
  b.counter = {x:8, y:12}
  D.plan(duel)
  const copy = D.copy(duel)
  D.plan(copy)
  assert.equal(copy.units[1].act.type, 'rest')
  D.step(copy,'x')
  assert.equal(copy.units[1].act.skill,'盾锋反击')
  D.step(copy,'x')
  assert.equal(copy.units[1].act.type,'rest')
}
for (const secret of [true, false]) {
  const g = arena(1)
  const play = path => {for (const d of path) assert(D.step(g,d))}
  if (secret) {
    play('rxxxuuuulluudulurruudddldrurdrrdxdlulllllduul')
    assert.equal(g.phase,'ritual')
    assert(D.ascend(g))
    play('rdrddddlruurdldlururlurdllxddlurlruu')
    assert(g.royal.won)
  } else play('rxxxuuuulluuulururrrr')
  assert.equal(g.earned,secret ? 708 : 208)
  assert(D.trade(g,'pass'))
  assert(D.next(g))
  assert.equal(g.room,200)
  assert(!g.royal)
}
