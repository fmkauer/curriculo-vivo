import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'

// Parse a saved page without executing scripts or loading any external resources.
const [, , file, term] = process.argv
assert(file && /^20\d\d-[12]$/.test(term), 'Usage: node scripts/import-offering.mjs <portal.html> YYYY-N')
const { document } = new JSDOM(await readFile(file)).window
const clean = node => node?.textContent.replace(/\s+/g, ' ').trim() ?? ''
assert.equal(clean(document.querySelector('#principal b')), 'ENGENHARIA DE PRODUÇÃO')
assert.equal(clean(document.querySelector('select[name=PL] option[selected]')), term.replace('-', '/'))
const date = clean(document.querySelector('#principal')).match(/Situação em (\d\d)\/(\d\d)\/(\d\d) - (\d\d:\d\d)/)
assert(date, 'Snapshot date missing')
const source = {
  description: 'UFRGS · Portal do Aluno · Horários e Vagas por Grupo de Matrícula · Engenharia de Produção',
  retrievedAt: `20${date[3]}-${date[2]}-${date[1]}`,
  localTime: date[4],
}
const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const [header, ...rows] = document.querySelector('#Horarios').rows
assert.match(clean(header.cells[8]), /^Horários/)
assert.equal(clean(header.cells[9]), 'Professores')
assert(rows.length)
const offerings = []
const ids = new Set()
const number = cell => {
  assert.match(clean(cell), /^\d+$/)
  return Number(clean(cell))
}
for (const { cells } of rows) {
  if (clean(cells[0])) {
    const match = clean(cells[0]).match(/^\(([A-Z0-9]+)\) (.+)$/)
    assert(match, clean(cells[0]))
    offerings.push({ subjectCode: match[1], subjectName: match[2], credits: number(cells[1]), sections: [] })
  }
  const subject = offerings.at(-1)
  const label = clean(cells[2])
  const id = `${subject.subjectCode}-${label}`
  assert(label && !ids.has(id), id)
  ids.add(id)
  const meetings = [...cells[8].querySelectorAll('li.hor')].map(node => {
    const match = clean(node).match(/^(\S+) (\d{1,2}:\d\d)-(\d{1,2}:\d\d) \d+$/)
    assert(match && days.includes(match[1]), `${id}: ${clean(node)}`)
    const [, day, start, end] = match
    const room = node.nextElementSibling
    return {
      day: days.indexOf(day) + 1, start: start.padStart(5, '0'), end: end.padStart(5, '0'),
      location: room?.matches('a.clicavel') ? clean(room) : null,
    }
  })
  assert(meetings.length && !cells[8].querySelector('li:not(.hor, .obs)'), id)
  const professors = [...cells[9].querySelectorAll('li')].map(node =>
    clean(node).replace(/ - (Ministrante|Responsável).*$/i, '')
  ).filter(name => name && !/não definido/i.test(name))
  const note = [...cells[8].querySelectorAll('li.obs')].map(clean).join(' ') || undefined
  subject.sections.push({ id, label, meetings, professors, note,
    seats: { returning: number(cells[3]), incoming: number(cells[4]) } })
}
const output = new URL(`../data/offerings/ufrgs/engenharia-de-producao/${term}.json`, import.meta.url)
await writeFile(output, JSON.stringify({ schemaVersion: 1, term, source, offerings }, null, 2) + '\n')
console.log(term, offerings.length, 'disciplinas,', ids.size, 'turmas')
