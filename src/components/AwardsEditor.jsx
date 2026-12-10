import { useState } from 'react'

// Editor das categorias de premio POR VOTACAO (as automaticas nao sao editaveis).
// Compartilhado com a sala.
export default function AwardsEditor({ categories, onSave, onClose }) {
  const [list, setList] = useState(categories)
  const [emoji, setEmoji] = useState('🏅')
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')

  function slug(s) {
    return (
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || `cat_${Date.now()}`
    )
  }

  function addItem() {
    const t = title.trim()
    if (!t) return
    setList((l) => [
      ...l,
      { id: slug(t), emoji: emoji.trim() || '🏅', title: t, desc: desc.trim() },
    ])
    setTitle('')
    setDesc('')
    setEmoji('🏅')
  }

  function removeItem(i) {
    setList((l) => l.filter((_, idx) => idx !== i))
  }

  function editField(i, field, value) {
    setList((l) => l.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-ln-border bg-ln-panel shadow-ln-glow">
        <div className="flex items-center justify-between border-b border-ln-border p-5">
          <div>
            <h2 className="font-display text-xl text-white">Categorias de premio</h2>
            <p className="text-xs text-ln-gray">
              Categorias por votacao ({list.length}). As automaticas sao calculadas pelo app.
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
          {/* adicionar nova */}
          <div className="mb-4 flex flex-wrap gap-2">
            <input
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              maxLength={4}
              className="w-16 rounded-lg border border-ln-border bg-ln-black px-2 py-2 text-center text-sm text-white outline-none focus:border-ln-red"
              title="Emoji"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titulo (ex: MVP da Zoeira)"
              className="min-w-[160px] flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
            />
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Descricao (opcional)"
              className="min-w-[160px] flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
            />
            <button
              onClick={addItem}
              className="rounded-lg bg-ln-red px-4 py-2 text-sm font-bold text-white transition hover:bg-ln-red-dark"
            >
              + Add
            </button>
          </div>

          <ul className="flex flex-col gap-2">
            {list.map((c, i) => (
              <li key={c.id + i} className="flex items-center gap-2">
                <input
                  value={c.emoji}
                  onChange={(e) => editField(i, 'emoji', e.target.value)}
                  maxLength={4}
                  className="w-14 rounded-lg border border-ln-border bg-ln-black px-2 py-2 text-center text-sm text-white outline-none focus:border-ln-red"
                />
                <input
                  value={c.title}
                  onChange={(e) => editField(i, 'title', e.target.value)}
                  className="flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
                />
                <input
                  value={c.desc}
                  onChange={(e) => editField(i, 'desc', e.target.value)}
                  placeholder="descricao"
                  className="flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-ln-gray outline-none focus:border-ln-red"
                />
                <button
                  onClick={() => removeItem(i)}
                  className="rounded-lg border border-ln-border px-2.5 py-2 text-ln-gray transition hover:border-ln-red hover:text-ln-red"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-ln-border p-5">
          <button
            onClick={onClose}
            className="rounded-lg border border-ln-border px-4 py-2 text-sm text-ln-gray transition hover:text-white"
          >
            Cancelar
          </button>
          <button
            onClick={() => onSave(list.filter((c) => c.title.trim()))}
            className="rounded-lg bg-ln-red px-5 py-2 text-sm font-bold text-white transition hover:bg-ln-red-dark"
          >
            Salvar para todos
          </button>
        </div>
      </div>
    </div>
  )
}
