import { useEffect, useState } from 'react'
import { useProfile } from './profile'
import { Field } from './ui'

export function ImageInput({ name = 'file', label = 'Foto', current, error }) {
  const [preview, setPreview] = useState('')
  const [remove, setRemove] = useState(false)
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function select(event) {
    const file = event.target.files[0]
    setPreview(file && file.size <= 1_000_000 ? URL.createObjectURL(file) : '')
    setRemove(false)
  }

  return (
    <div className="grid min-w-0 gap-2 rounded-xl border border-line p-3">
      {(preview || current) && (
        <img src={preview || current} alt={label} className={`h-36 w-full rounded-lg bg-tint object-contain ${remove ? 'opacity-40' : ''}`} />
      )}
      <Field label={label} name={name} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={select} error={error} disabled={remove} />
      <p className="text-xs text-muted">JPG, PNG atau WebP, maksimal 1 MB.</p>
      {current && !preview && (
        <label className="flex items-center gap-2 text-xs">
          <input name={name === 'file' ? 'removeImage' : `remove-${name}`} type="checkbox"
            checked={remove} onChange={(event) => setRemove(event.target.checked)} />
          Hapus gambar saat disimpan
        </label>
      )}
    </div>
  )
}

export function OrganizationFields({ module, item, errors }) {
  const { services } = useProfile()
  const isPriority = module === 'prioritas'
  const isSchedule = module === 'jadwal-rutin'
  return (
    <>
      <Field label={isPriority ? 'Uraian prioritas' : 'Nama'} name="name" defaultValue={item?.name}
        maxLength={255} error={errors.name} required />
      {module === 'amal-usaha' && (
        <>
          <Field label="Alamat" name="address" multiline defaultValue={item?.address} error={errors.address} />
          <Field label="Tautan peta (opsional)" name="mapUrl" type="url" maxLength={1000}
            defaultValue={item?.mapUrl} error={errors.mapUrl} placeholder="https://maps.app.goo.gl/…" />
          <p className="text-xs text-muted">Kosongkan tautan untuk mencari alamat di Google Maps secara otomatis.</p>
          <Field label="Deskripsi (opsional)" name="description" multiline defaultValue={item?.description} error={errors.description} />
          <ImageInput label="Foto amal usaha" current={item?.image} error={errors.file} />
        </>
      )}
      {isPriority && (
        <>
          <Field label="Judul fokus di halaman Amal Usaha (opsional)" name="enterpriseFocus"
            maxLength={150} defaultValue={item?.enterpriseFocus} error={errors.enterpriseFocus} />
          <p className="text-xs text-muted">Semua prioritas muncul di Layanan. Isi judul fokus agar juga tampil di Amal Usaha.</p>
        </>
      )}
      {isSchedule && (
        <Field label="Hari dan jam kegiatan" name="schedule" maxLength={255} placeholder="Contoh: Jumat, 16.00 WIB"
          required defaultValue={item?.schedule} error={errors.schedule} />
      )}
      {(isSchedule || isPriority) && (
        <label className="block text-xs font-bold">
          <span className="mb-1.5 block">Majelis atau lembaga terkait{isPriority && ' (opsional)'}</span>
          <select name="program" required={isSchedule} className="field" defaultValue={item?.program ?? ''}>
            <option value="">{isSchedule ? 'Pilih majelis atau lembaga' : 'Tanpa tautan program'}</option>
            {services.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
          </select>
          {errors.program && <span className="mt-1 block text-red-700" role="alert">{errors.program}</span>}
        </label>
      )}
      {module === 'tautan' && (
        <Field label="Alamat situs" name="url" type="url" maxLength={200} placeholder="https://"
          required defaultValue={item?.url} error={errors.url} />
      )}
      <Field label="Urutan tampil" name="position" type="number" min={0} max={32767} required
        defaultValue={item?.position ?? 0} error={errors.position} />
    </>
  )
}
