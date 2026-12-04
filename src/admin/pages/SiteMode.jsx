import { useEffect, useState } from 'react';
import { getSiteModeSettings, saveSiteMode } from '../../cms/api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, CardHeader, Field, Input, Notice, PageHeader, Spinner, Textarea, cx, formatDate } from '../ui.jsx';

const MODES = [
  { key: 'live', label: 'Live', tone: 'green', text: 'The website is open to everyone.' },
  { key: 'coming-soon', label: 'Coming soon', tone: 'info', text: 'Visitors see a launch notice and can leave their email to be told when you open.' },
  { key: 'maintenance', label: 'Down for maintenance', tone: 'amber', text: 'Visitors see a “back shortly” notice. The contact form is paused.' },
  { key: 'suspended', label: 'Suspended', tone: 'red', text: 'Visitors see that the site is unavailable. The contact form is paused.' },
];

const TEMPLATES = [
  { key: 'phone', label: 'Telephone', text: 'A gold telephone stands on the table and rings every few seconds.' },
  { key: 'invitation', label: 'Invitation', text: 'A sealed envelope lies on the table. Three seconds after the page loads it opens and the card slides up, reading “INVITED”.' },
];

export default function SiteMode() {
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [live, setLive] = useState(null); // the mode that is saved, to tell what changed
  const [state, setState] = useState({ busy: false, error: '', saved: false });
  const [error, setError] = useState('');
  useEffect(() => { getSiteModeSettings().then((r) => { setS(r); setLive(r.mode); }).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="sc-error">{error}</p>;
  if (!s) return <Spinner />;
  const admin = user.role === 'admin';
  const current = MODES.find((m) => m.key === live);
  const notice = s.notices[s.mode];
  const setNotice = (k, v) => { setState((x) => ({ ...x, saved: false })); setS({ ...s, notices: { ...s.notices, [s.mode]: { ...notice, [k]: v } } }); };

  const submit = async () => {
    if (s.mode !== 'live' && s.mode !== live && !window.confirm(`Visitors will stop seeing the website and see the “${MODES.find((m) => m.key === s.mode).label}” page instead. Continue?`)) return;
    setState({ busy: true, error: '', saved: false });
    try {
      const next = await saveSiteMode(s);
      setS(next); setLive(next.mode);
      setState({ busy: false, error: '', saved: true });
    } catch (err) {
      setState({ busy: false, error: err.message, saved: false });
    }
  };

  return (
    <>
      <PageHeader title="Site mode" description="Switch the website between live and a notice page. Takes effect immediately." actions={<Badge tone={current.tone}>Now: {current.label}</Badge>} />
      {!admin && <Notice tone="warning">Only admins can change the site mode.</Notice>}
      {live !== 'live' && <Notice tone="warning">Visitors currently see the “{current.label}” page. Signed-in editors still see the full site, with a banner on top.</Notice>}

      <Card className="sc-mt">
        <CardHeader title="Mode" />
        <div className="sc-form">
          {MODES.map((m) => (
            <label key={m.key} className={cx('sc-modeopt', s.mode === m.key && 'is-on')}>
              <input type="radio" name="mode" value={m.key} checked={s.mode === m.key} disabled={!admin} onChange={() => { setState((x) => ({ ...x, saved: false })); setS({ ...s, mode: m.key }); }} />
              <span><strong>{m.label}</strong><small>{m.text}</small></span>
            </label>
          ))}
        </div>
      </Card>

      {s.mode !== 'live' && (
        <Card className="sc-mt">
          <CardHeader title="Template" description={`How the “${MODES.find((m) => m.key === s.mode).label}” page looks. Both keep the same room, table, lamps and wording, and you can change it at any time.`} />
          <div className="sc-form">
            {TEMPLATES.map((t) => (
              <label key={t.key} className={cx('sc-modeopt', (s.template || 'phone') === t.key && 'is-on')}>
                <input type="radio" name="template" value={t.key} checked={(s.template || 'phone') === t.key} disabled={!admin} onChange={() => { setState((x) => ({ ...x, saved: false })); setS({ ...s, template: t.key }); }} />
                <span><strong>{t.label}</strong><small>{t.text}</small></span>
              </label>
            ))}
          </div>
        </Card>
      )}

      {s.mode !== 'live' && (
        <Card className="sc-mt">
          <CardHeader title="What visitors see" description={`Wording for the “${MODES.find((m) => m.key === s.mode).label}” page.`} />
          <div className="sc-form">
            <Field label="Heading"><Input value={notice.title} maxLength={120} disabled={!admin} onChange={(e) => setNotice('title', e.target.value)} /></Field>
            <Field label="Line under the heading" help="Keep it short; it is set in small spaced capitals."><Textarea rows={2} value={notice.message} maxLength={160} disabled={!admin} onChange={(e) => setNotice('message', e.target.value)} /></Field>
            {s.mode !== 'suspended' && (
              <Field label={s.mode === 'coming-soon' ? 'Opening date (optional)' : 'Expected back (optional)'} help="Shown under the message. Leave empty to hide it.">
                <Input type="datetime-local" value={notice.date} disabled={!admin} onChange={(e) => setNotice('date', e.target.value)} />
              </Field>
            )}
            <label className="sc-check">
              <input type="checkbox" checked={s.showContact} disabled={!admin} onChange={(e) => { setState((x) => ({ ...x, saved: false })); setS({ ...s, showContact: e.target.checked }); }} />
              Show the email and phone from Site settings
            </label>
          </div>
        </Card>
      )}

      <Card className="sc-mt">
        <CardHeader title="Butterfly" description="A golden butterfly that flies around the notice page, lands on the phone, table and leaves, then takes off again. It is never shown on phones." />
        <div className="sc-form">
          <label className="sc-check">
            <input type="checkbox" checked={s.butterfly !== false} disabled={!admin} onChange={(e) => { setState((x) => ({ ...x, saved: false })); setS({ ...s, butterfly: e.target.checked }); }} />
            Show the butterfly on the Coming soon, Maintenance and Suspended pages
          </label>
        </div>
      </Card>

      <p className="sc-mt"><small>
        Search engines are told to stay away while the site is not live. Pages already stored by a visitor’s browser switch within a moment of their next visit.
        {s.updatedAt && ` Last changed ${formatDate(s.updatedAt)}${s.updatedBy ? ` by ${s.updatedBy}` : ''}.`}
      </small></p>

      <div className="sc-savebar">
        {state.error && <span className="sc-error" role="alert">{state.error}</span>}
        {state.saved && <span className="sc-ok">Saved — the site is now {MODES.find((m) => m.key === live).label}</span>}
        <Button variant="primary" onClick={submit} disabled={!admin || state.busy}>{state.busy ? 'Saving…' : 'Save mode'}</Button>
      </div>
    </>
  );
}
