import { RIREKISHO_DATA, SHOKUMU_DATA } from '../data/portfolioData';

export type ResumePrintMode = 'rirekisho' | 'shokumukeirekisho' | 'both';

interface ResumePrintSheetProps {
  mode: ResumePrintMode;
}

/**
 * Official JIS-standard A4 Japanese Rirekisho (履歴書) and Shokumukeirekisho (職務経歴書)
 * print surface. Hidden on screen (.print-only) and rendered at vector print resolution
 * when the user exports to PDF via window.print().
 */
export function ResumePrintSheet({ mode }: ResumePrintSheetProps) {
  const showRirekisho = mode === 'rirekisho' || mode === 'both';
  const showShokumu = mode === 'shokumukeirekisho' || mode === 'both';

  return (
    <div id="rmdhn-print-root" className="print-only" aria-hidden="true">
      {/* ================================================================= */}
      {/* DOCUMENT 1: JIS 履歴書 (RIREKISHO)                                */}
      {/* ================================================================= */}
      {showRirekisho && (
        <section className="jis-page">
          {/* Header Row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '6pt',
              borderBottom: '1.5pt solid #141413',
              paddingBottom: '4pt',
            }}
          >
            <h1 style={{ fontSize: '18pt', fontWeight: 700, letterSpacing: '0.35em', margin: 0 }}>
              履歴書
            </h1>
            <span style={{ fontSize: '9pt' }}>{RIREKISHO_DATA.asOfJp}</span>
          </div>

          {/* Identity Grid + Official 30mm x 40mm ID Photo */}
          <div style={{ display: 'flex', gap: '8pt', alignItems: 'stretch', marginBottom: '6pt' }}>
            <div style={{ flex: 1 }}>
              <table className="jis-table">
                <tbody>
                  <tr>
                    <th style={{ width: '16%' }}>フリガナ</th>
                    <td colSpan={3} style={{ fontSize: '8.5pt' }}>
                      {RIREKISHO_DATA.furigana}
                    </td>
                  </tr>
                  <tr>
                    <th>氏名</th>
                    <td
                      colSpan={3}
                      style={{ fontSize: '14pt', fontWeight: 700, paddingTop: '6pt', paddingBottom: '6pt' }}
                    >
                      {RIREKISHO_DATA.fullName}
                    </td>
                  </tr>
                  <tr>
                    <th>生年月日</th>
                    <td style={{ width: '54%' }}>{RIREKISHO_DATA.dobJp}</td>
                    <th style={{ width: '12%' }}>性別</th>
                    <td style={{ width: '18%', textAlign: 'center' }}>{RIREKISHO_DATA.genderJp}</td>
                  </tr>
                  <tr>
                    <th>フリガナ</th>
                    <td colSpan={3} style={{ fontSize: '7.5pt' }}>
                      {RIREKISHO_DATA.addressFurigana}
                    </td>
                  </tr>
                  <tr>
                    <th>現住所</th>
                    <td colSpan={3} style={{ fontSize: '8pt' }}>
                      {RIREKISHO_DATA.address}
                    </td>
                  </tr>
                  <tr>
                    <th>電話番号</th>
                    <td>{RIREKISHO_DATA.phone}</td>
                    <th>Eメール</th>
                    <td style={{ fontSize: '7.8pt', wordBreak: 'break-all' }}>{RIREKISHO_DATA.email}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              style={{
                width: '32mm',
                minHeight: '42mm',
                border: '0.75pt solid #141413',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                backgroundColor: '#fafaf8',
              }}
            >
              <img
                src={RIREKISHO_DATA.photoUrl}
                alt="リオ・ラマダン 証明写真"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
          </div>

          {/* Education & Work History Table (学歴・職歴) */}
          <table className="jis-table" style={{ marginBottom: '6pt' }}>
            <thead>
              <tr>
                <th style={{ width: '10%' }}>年</th>
                <th style={{ width: '7%' }}>月</th>
                <th>学歴・職歴（各別にまとめて書く）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ textAlign: 'center' }} />
                <td style={{ textAlign: 'center' }} />
                <td style={{ textAlign: 'center', fontWeight: 700 }}>学歴</td>
              </tr>
              {RIREKISHO_DATA.education.map((row) => (
                <tr key={`${row.year}-${row.month}-${row.jp}`}>
                  <td style={{ textAlign: 'center' }}>{row.year}</td>
                  <td style={{ textAlign: 'center' }}>{row.month}</td>
                  <td>{row.jp}</td>
                </tr>
              ))}
              <tr>
                <td style={{ textAlign: 'center' }} />
                <td style={{ textAlign: 'center' }} />
                <td style={{ textAlign: 'center', fontWeight: 700 }}>職歴</td>
              </tr>
              {RIREKISHO_DATA.career.map((row) => (
                <tr key={`${row.year}-${row.month}-${row.jp}`}>
                  <td style={{ textAlign: 'center' }}>{row.year}</td>
                  <td style={{ textAlign: 'center' }}>{row.month}</td>
                  <td>{row.jp}</td>
                </tr>
              ))}
              <tr>
                <td />
                <td />
                <td style={{ textAlign: 'right', paddingRight: '14pt' }}>以上</td>
              </tr>
            </tbody>
          </table>

          {/* Licenses & Certifications (免許・資格) */}
          <table className="jis-table" style={{ marginBottom: '6pt' }}>
            <thead>
              <tr>
                <th style={{ width: '10%' }}>年</th>
                <th style={{ width: '7%' }}>月</th>
                <th>免許・資格</th>
              </tr>
            </thead>
            <tbody>
              {RIREKISHO_DATA.licenses.map((lic) => (
                <tr key={`${lic.year}-${lic.month}-${lic.jp}`}>
                  <td style={{ textAlign: 'center' }}>{lic.year}</td>
                  <td style={{ textAlign: 'center' }}>{lic.month}</td>
                  <td>{lic.jp}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Personal Details Strip */}
          <table className="jis-table" style={{ marginBottom: '6pt' }}>
            <tbody>
              <tr>
                <th style={{ width: '24%' }}>扶養家族数（配偶者を除く）</th>
                <td style={{ width: '12%', textAlign: 'center' }}>{RIREKISHO_DATA.personal.dependentsJp}</td>
                <th style={{ width: '10%' }}>配偶者</th>
                <td style={{ width: '10%', textAlign: 'center' }}>{RIREKISHO_DATA.personal.spouseJp}</td>
                <th style={{ width: '18%' }}>配偶者の扶養義務</th>
                <td style={{ width: '10%', textAlign: 'center' }}>{RIREKISHO_DATA.personal.spouseSupportJp}</td>
                <th style={{ width: '8%' }}>血液型</th>
                <td style={{ width: '8%', textAlign: 'center' }}>{RIREKISHO_DATA.personal.bloodTypeJp}</td>
              </tr>
              <tr>
                <th>身長・体重</th>
                <td colSpan={7}>{RIREKISHO_DATA.personal.heightWeightJp}</td>
              </tr>
            </tbody>
          </table>

          {/* Motivation (志望動機) */}
          <table className="jis-table jis-avoid-break" style={{ marginBottom: '6pt' }}>
            <tbody>
              <tr>
                <th style={{ textAlign: 'left', paddingLeft: '6pt' }}>志望動機・自己PR</th>
              </tr>
              <tr>
                <td style={{ padding: '6pt 7pt', lineHeight: 1.55 }}>{RIREKISHO_DATA.motivation.jp}</td>
              </tr>
            </tbody>
          </table>

          {/* Personal Preferences (本人希望記入欄) */}
          <table className="jis-table jis-avoid-break">
            <tbody>
              <tr>
                <th style={{ textAlign: 'left', paddingLeft: '6pt' }}>
                  本人希望記入欄（特に給料・職種・勤務時間・勤務地・その他についての希望などがあれば記入）
                </th>
              </tr>
              <tr>
                <td style={{ padding: '6pt 7pt', lineHeight: 1.55 }}>{RIREKISHO_DATA.preferences.jp}</td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* ================================================================= */}
      {/* DOCUMENT 2: 職務経歴書 (SHOKUMUKEIREKISHO)                         */}
      {/* ================================================================= */}
      {showShokumu && (
        <section className={`jis-page ${showRirekisho ? 'jis-page-break' : ''}`}>
          {/* Document Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              borderBottom: '1.5pt solid #141413',
              paddingBottom: '5pt',
              marginBottom: '10pt',
            }}
          >
            <h1 style={{ fontSize: '17pt', fontWeight: 700, letterSpacing: '0.28em', margin: 0 }}>
              職務経歴書
            </h1>
            <div style={{ textAlign: 'right', fontSize: '8.5pt', lineHeight: 1.5 }}>
              <div>{RIREKISHO_DATA.asOfJp}</div>
              <div style={{ fontWeight: 700 }}>
                氏名：{RIREKISHO_DATA.fullName}（{RIREKISHO_DATA.furigana}）
              </div>
            </div>
          </div>

          {/* 1. 職務要約 */}
          <div className="jis-avoid-break" style={{ marginBottom: '9pt' }}>
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                borderLeft: '3pt solid #141413',
                paddingLeft: '6pt',
                marginBottom: '4pt',
              }}
            >
              ■ 職務要約
            </h2>
            <p style={{ fontSize: '8.5pt', lineHeight: 1.6, margin: 0 }}>{SHOKUMU_DATA.summary.jp}</p>
          </div>

          {/* 2. 活かせる経験・知識・技術 */}
          <div className="jis-avoid-break" style={{ marginBottom: '9pt' }}>
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                borderLeft: '3pt solid #141413',
                paddingLeft: '6pt',
                marginBottom: '4pt',
              }}
            >
              ■ 活かせる経験・知識・技術
            </h2>
            <ul style={{ margin: 0, paddingLeft: '14pt', fontSize: '8.5pt', lineHeight: 1.55 }}>
              {SHOKUMU_DATA.capabilities.jp.map((cap) => (
                <li key={cap} style={{ marginBottom: '2pt' }}>
                  {cap}
                </li>
              ))}
            </ul>
          </div>

          {/* 3. 職務経歴 */}
          <div style={{ marginBottom: '9pt' }}>
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                borderLeft: '3pt solid #141413',
                paddingLeft: '6pt',
                marginBottom: '5pt',
              }}
            >
              ■ 職務経歴
            </h2>

            <table className="jis-table" style={{ marginBottom: '7pt' }}>
              <tbody>
                <tr>
                  <th style={{ width: '16%' }}>企業名</th>
                  <td style={{ fontWeight: 700 }}>{SHOKUMU_DATA.companyName}</td>
                  <th style={{ width: '14%' }}>在籍期間</th>
                  <td style={{ width: '24%' }}>{SHOKUMU_DATA.periodJp}</td>
                </tr>
                <tr>
                  <th>従業員数</th>
                  <td>{SHOKUMU_DATA.employeesJp}</td>
                  <th>雇用形態</th>
                  <td>{SHOKUMU_DATA.employmentTypeJp}</td>
                </tr>
              </tbody>
            </table>

            {SHOKUMU_DATA.projects.map((proj) => (
              <div key={proj.id} className="jis-avoid-break" style={{ marginBottom: '6pt' }}>
                <table className="jis-table">
                  <tbody>
                    <tr>
                      <th style={{ width: '18%' }}>プロジェクト名</th>
                      <td colSpan={3} style={{ fontWeight: 700 }}>
                        {proj.number}. {proj.titleJp}
                      </td>
                    </tr>
                    <tr>
                      <th>期間</th>
                      <td style={{ width: '32%' }}>{proj.period}</td>
                      <th style={{ width: '14%' }}>体制・役割</th>
                      <td style={{ width: '36%' }}>
                        {proj.teamJp} ／ {proj.roleJp}
                      </td>
                    </tr>
                    <tr>
                      <th>開発環境・技術</th>
                      <td colSpan={3} style={{ fontSize: '8pt' }}>
                        {proj.environment}
                      </td>
                    </tr>
                    <tr>
                      <th>業務内容・実績</th>
                      <td colSpan={3}>
                        <ul style={{ margin: 0, paddingLeft: '13pt', lineHeight: 1.5 }}>
                          {proj.detailsJp.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* 4. 言語別経験年数 */}
          <div className="jis-avoid-break" style={{ marginBottom: '9pt' }}>
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                borderLeft: '3pt solid #141413',
                paddingLeft: '6pt',
                marginBottom: '5pt',
              }}
            >
              ■ 言語別経験年数
            </h2>
            <table className="jis-table">
              <thead>
                <tr>
                  <th style={{ width: '28%' }}>言語・フレームワーク</th>
                  <th style={{ width: '14%' }}>経験年数</th>
                  <th>主な業務適用範囲</th>
                </tr>
              </thead>
              <tbody>
                {SHOKUMU_DATA.languageExperience.map((lang) => (
                  <tr key={lang.name}>
                    <td style={{ fontWeight: 600 }}>{lang.name}</td>
                    <td style={{ textAlign: 'center' }}>{lang.yearsJp}</td>
                    <td>{lang.scope.jp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5. 資格・備考 */}
          <div className="jis-avoid-break">
            <h2
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                borderLeft: '3pt solid #141413',
                paddingLeft: '6pt',
                marginBottom: '4pt',
              }}
            >
              ■ 資格・備考
            </h2>
            <ul style={{ margin: 0, paddingLeft: '14pt', fontSize: '8.5pt', lineHeight: 1.55 }}>
              {SHOKUMU_DATA.remarks.jp.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p style={{ textAlign: 'right', fontSize: '8.5pt', marginTop: '8pt' }}>以上</p>
          </div>
        </section>
      )}
    </div>
  );
}
