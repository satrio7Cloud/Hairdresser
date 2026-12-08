import { useState, type FormEvent } from 'react';
import type { AccountRole, AppPage, BarberAccount, OwnerAccount } from '../types.ts';

interface AuthPageProps {
  onRegisterOwner: (owner: OwnerAccount) => void;
  onRegisterBarber: (barber: BarberAccount) => void;
  onNavigate: (page: AppPage) => void;
}

export function AuthPage({
  onRegisterOwner,
  onRegisterBarber,
  onNavigate,
}: AuthPageProps) {
  const [tab, setTab] = useState<'register' | 'login'>('register');
  const [role, setRole] = useState<AccountRole>('owner');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Owner fields
  const [shopName, setShopName] = useState('');
  const [address, setAddress] = useState('');
  const [openHours, setOpenHours] = useState('10:00 – 21:00 WIB');

  // Barber fields
  const [specialty, setSpecialty] = useState('Skin fade, taper, dan cukur jenggot');
  const [workDays, setWorkDays] = useState('Selasa–Minggu');
  const [barberMode, setBarberMode] = useState<'independent' | 'shop'>('independent');
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  const [loginRole, setLoginRole] = useState<AccountRole>('owner');
  const [message, setMessage] = useState('');

  const handleRegister = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2 || phone.trim().length < 8) {
      setMessage('Lengkapi nama minimal 2 karakter dan nomor WhatsApp yang valid.');
      return;
    }

    if (role === 'owner') {
      const cleanShop = shopName.trim() || `Barbershop ${name.trim()}`;
      const code = `PR-${cleanShop
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 4)
        .toUpperCase()}-842`;
      onRegisterOwner({
        ownerName: name.trim(),
        phone: phone.trim(),
        shopName: cleanShop,
        address: address.trim() || 'Alamat studio belum diisi',
        openHours: openHours.trim() || '10:00 – 21:00 WIB',
        inviteCode: code,
      });
      onNavigate('owner');
      return;
    }

    onRegisterBarber({
      name: name.trim(),
      phone: phone.trim(),
      specialty: specialty.trim(),
      workDays: workDays.trim(),
      mode: barberMode,
      joinedShopName:
        barberMode === 'shop' && inviteCodeInput.trim()
          ? `Barbershop (${inviteCodeInput.trim().toUpperCase()})`
          : null,
    });
    onNavigate('barber');
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    onNavigate(loginRole === 'owner' ? 'owner' : 'barber');
  };

  return (
    <section className="page-shell">
      <div className="container auth-wrap">
        <div className="page-shell__head">
          <div>
            <h1>Gabung di Pangkas Rambut</h1>
            <p className="lead">
              Daftar sebagai Pemilik Barbershop atau Kapster Individu untuk mengelola jadwal Anda.
            </p>
          </div>
          <div className="seg" role="tablist" aria-label="Mode akun">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              className="seg__tab"
              onClick={() => {
                setTab('register');
                setMessage('');
              }}
            >
              Daftar Akun
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              className="seg__tab"
              onClick={() => {
                setTab('login');
                setMessage('');
              }}
            >
              Masuk
            </button>
          </div>
        </div>

        {tab === 'register' ? (
          <form className="panel" onSubmit={handleRegister}>
            <h2 className="panel__title">1. Pilih peran Anda</h2>
            <p className="panel__sub">
              Sesuaikan pendaftaran dengan cara Anda bekerja saat ini.
            </p>

            <div className="role-grid">
              <button
                type="button"
                className="role-card"
                aria-pressed={role === 'owner'}
                onClick={() => setRole('owner')}
              >
                <span className="role-card__title">Owner Barber</span>
                <span className="role-card__desc">
                  Punya barbershop sendiri. Kelola layanan, harga, jam buka, dan undang kapster.
                </span>
              </button>
              <button
                type="button"
                className="role-card"
                aria-pressed={role === 'barber'}
                onClick={() => setRole('barber')}
              >
                <span className="role-card__title">Kapster Individu</span>
                <span className="role-card__desc">
                  Bisa terima booking sendiri (freelance/home service) atau gabung ke barbershop.
                </span>
              </button>
            </div>

            <h2 className="panel__title">2. Lengkapi profil</h2>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="reg-name">Nama lengkap</label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder={role === 'owner' ? 'Contoh: Hendra Wijaya' : 'Contoh: Dimas Pratama'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="reg-phone">Nomor WhatsApp</label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  placeholder="0812xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="field field--full">
                <label htmlFor="reg-pass">Kata sandi</label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {role === 'owner' ? (
                <>
                  <div className="field">
                    <label htmlFor="shop-name">Nama Barbershop</label>
                    <input
                      id="shop-name"
                      type="text"
                      required
                      placeholder="Contoh: Pangkas Rambut Nusantara"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="shop-hours">Jam operasional</label>
                    <input
                      id="shop-hours"
                      type="text"
                      value={openHours}
                      onChange={(e) => setOpenHours(e.target.value)}
                    />
                  </div>
                  <div className="field field--full">
                    <label htmlFor="shop-addr">Alamat toko</label>
                    <input
                      id="shop-addr"
                      type="text"
                      placeholder="Jl. Merdeka No. 12"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="field">
                    <label htmlFor="barber-spec">Keahlian utama</label>
                    <input
                      id="barber-spec"
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="barber-days">Hari kerja</label>
                    <input
                      id="barber-days"
                      type="text"
                      value={workDays}
                      onChange={(e) => setWorkDays(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="barber-mode">Mode kerja</label>
                    <select
                      id="barber-mode"
                      value={barberMode}
                      onChange={(e) =>
                        setBarberMode(e.target.value as 'independent' | 'shop')
                      }
                    >
                      <option value="independent">Kapster Individu / Freelance</option>
                      <option value="shop">Gabung ke Barbershop (pakai kode undangan)</option>
                    </select>
                  </div>
                  {barberMode === 'shop' && (
                    <div className="field">
                      <label htmlFor="invite-code">Kode undangan toko</label>
                      <input
                        id="invite-code"
                        type="text"
                        placeholder="Contoh: PR-PANG-842"
                        value={inviteCodeInput}
                        onChange={(e) => setInviteCodeInput(e.target.value)}
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                {role === 'owner'
                  ? 'Daftar & buka Portal Owner'
                  : 'Daftar & buka Portal Kapster'}
              </button>
            </div>
            {message && <p className="form-status form-status--error">{message}</p>}
          </form>
        ) : (
          <form className="panel" onSubmit={handleLogin}>
            <h2 className="panel__title">Masuk ke Portal</h2>
            <p className="panel__sub">
              Pratinjau masuk cepat ke dashboard Owner Barber atau Kapster Individu.
            </p>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="login-role">Masuk sebagai</label>
                <select
                  id="login-role"
                  value={loginRole}
                  onChange={(e) => setLoginRole(e.target.value as AccountRole)}
                >
                  <option value="owner">Owner Barber</option>
                  <option value="barber">Kapster Individu</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="login-phone">Nomor WhatsApp</label>
                <input id="login-phone" type="tel" placeholder="0812xxxxxxxx" />
              </div>
              <div className="field field--full">
                <label htmlFor="login-pass">Kata sandi</label>
                <input id="login-pass" type="password" placeholder="••••••" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                Masuk ke Dashboard
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
