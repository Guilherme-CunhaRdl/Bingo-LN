import { useState } from 'react'

// Editor dos acontecimentos do bingo. As mudancas sao salvas na sala
// (compartilhadas com todos). Precisa de no minimo 24 itens.
export default function EventsEditor({ events, onSave, onClose, title = 'Editar acontecimentos' }) {
  const [list, setList] = useState(events)
  const [novo, setNovo] = useState('')

  function addItem() {
    const v = novo.trim()
    if (!v) return
    setList((l) => [...l, v])
    setNovo('')
  }

  function removeItem(i) {
    setList((l) => l.filter((_, idx) => idx !== i))
  }

  function editItem(i, value) {
    setList((l) => l.map((item, idx) => (idx === i ? value : item)))
  }

  const tooFew = list.length < 24

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-ln-border bg-ln-panel shadow-ln-glow">
        <div className="flex items-center justify-between border-b border-ln-border p-5">
          <div>
            <h2 className="font-display text-xl text-white">{title}</h2>
            <p className="text-xs text-ln-gray">
              {list.length} itens • minimo 24 para montar a cartela
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-ln-border px-3 py-1.5 text-sm text-ln-gray transition hover:border-ln-red hover:text-white"
          >
            Fechar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex gap-2">
            <input
              value={novo}
              onChange={(e) => setNovo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem())}
              placeholder="Novo acontecimento do TGA..."
              className="flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
            />
            <button
              onClick={addItem}
              className="rounded-lg bg-ln-red px-4 py-2 text-sm font-bold text-white transition hover:bg-ln-red-dark"
            >
              + Add
            </button>
          </div>

          <ul className="flex flex-col gap-2">
            {list.map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-6 text-right text-xs text-ln-gray">{i + 1}.</span>
                <input
                  value={item}
                  onChange={(e) => editItem(i, e.target.value)}
                  className="flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
                />
                <button
                  onClick={() => removeItem(i)}
                  className="rounded-lg border border-ln-border px-2.5 py-2 text-ln-gray transition hover:border-ln-red hover:text-ln-red"
                  title="Remover"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ln-border p-5">
          {tooFew ? (
            <p className="text-xs text-yellow-500">
              Faltam {24 - list.length} itens para salvar.
            </p>
          ) : (
            <p className="text-xs text-green-400">Pronto para salvar.</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-ln-border px-4 py-2 text-sm text-ln-gray transition hover:text-white"
            >
              Cancelar
            </button>
            <button
              onClick={() => onSave(list.map((s) => s.trim()).filter(Boolean))}
              disabled={tooFew}
              className="rounded-lg bg-ln-red px-5 py-2 text-sm font-bold text-white transition hover:bg-ln-red-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              Salvar para todos
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
