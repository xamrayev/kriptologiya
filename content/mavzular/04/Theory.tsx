// 4-mavzu nazariyasi (docs/mavzular/04-diffie-hellman-rsa.md, 1-bo'lim).
export function Theory4() {
  return (
    <>
      <h3>1. Modul arifmetikasi</h3>
      <p>
        <span className="mono">a mod n</span> — a ni n ga bo'lgandagi qoldiq. Soat kabi: 23 soatlik soatda 25 → 2.
      </p>
      <div className="formula">(x · y) mod n = ((x mod n) · (y mod n)) mod n</div>
      <p>
        Shuning uchun katta darajalarni oraliq natijalarni kichraytirib hisoblash mumkin. <b>Tez darajaga ko'tarish</b>: daraja ikkilikda
        yoziladi, registr = 1; har bitda "kvadratga ko'tar", bit 1 bo'lsa "asosga ko'paytir". L bitli daraja uchun L ta kvadrat va ≈ L/2
        ko'paytirish yetadi, oddiy usulda esa ≈ 2ᴸ ko'paytirish kerak bo'lardi.
      </p>
      <p>
        <b>Element tartibi</b> — gᵈ ≡ 1 (mod p) bo'ladigan eng kichik d; u doim p − 1 ning bo'luvchisi. Tartibi p − 1 ga teng g{" "}
        <b>primitiv ildiz (generator)</b> deyiladi: uning darajalari 1..p−1 sonlarning hammasini hosil qiladi. Masalan, p = 23 da 5 —
        primitiv ildiz (tartibi 22), 2 esa emas (tartibi 11).
      </p>

      <h3>2. Diffie-Hellman (1976)</h3>
      <p>Ochiq kanal orqali umumiy maxfiy kalitni kelishib olish protokoli.</p>
      <table>
        <tbody>
          <tr><th>Qadam</th><th>Alisa</th><th>Ochiq kanal</th><th>Bob</th></tr>
          <tr><td>1</td><td colSpan={3} className="mono">p = 23, g = 5 — hammaga ma'lum</td></tr>
          <tr><td>2</td><td className="mono">a = 6 (maxfiy)</td><td /><td className="mono">b = 15 (maxfiy)</td></tr>
          <tr><td>3</td><td className="mono">A = 5⁶ mod 23 = 8</td><td className="mono">A = 8 → ← B = 19</td><td className="mono">B = 5¹⁵ mod 23 = 19</td></tr>
          <tr><td>4</td><td className="mono">K = 19⁶ mod 23 = 2</td><td /><td className="mono">K = 8¹⁵ mod 23 = 2</td></tr>
        </tbody>
      </table>
      <p>
        Eva <span className="mono">p, g, A, B</span> ni ko'radi, lekin a yoki b ni topish uchun <b>diskret logarifm</b> muammosini yechishi
        kerak — katta p (2048 bit) da bu amalda imkonsiz. Ammo Eva kanalga <b>o'rtaga</b> kirib olsa (MITM), Alisa bilan ham, Bob bilan
        ham alohida kalit kelishadi. Himoya — ochiq qiymatlarni <b>autentifikatsiya</b> qilish (imzolash yoki kalit "barmoq izi"ni boshqa
        kanal orqali solishtirish; TLS 1.3 da imzo ishlatiladi).
      </p>

      <h3>3. RSA (1977)</h3>
      <div className="formula">
        n = p·q · φ(n) = (p−1)(q−1) · EKUB(e, φ) = 1 · d = e⁻¹ mod φ(n)
        <br />
        shifrlash: c = mᵉ mod n · deshifrlash: m = cᵈ mod n (m &lt; n)
      </div>
      <p>
        Ochiq kalit <span className="mono">(e, n)</span> — "ochiq qulf", yopiq kalit <span className="mono">(d, n)</span>. d kengaytirilgan
        Evklid algoritmi bilan topiladi. Misol: p = 61, q = 53 → n = 3233, φ = 3120, e = 17, d = 2753; m = 65 → c = 2790 → m = 65.
      </p>
      <p>
        Tub sonlar <b>Miller-Rabin</b> testi bilan tanlanadi. Oddiy Ferma testini (2ⁿ⁻¹ mod n = 1) ba'zi murakkab sonlar "aldaydi"
        (psevdotublar, Karmayk sonlari: 561, 1105, 1729 …).
      </p>
      <p>
        Matn shifrlanganda baytlar bloklarga yig'iladi: blok qiymati n dan kichik bo'lishi shart (256ᵏ &lt; n).
      </p>
      <p>
        <b>Xavfsizlik:</b> n ni p · q ga ajrata olgan odam φ(n) va d ni topadi, shuning uchun n ≥ 2048 bit. "Darslik RSA" (to'ldirishsiz)
        deterministik: bir xil m → bir xil c, shuning uchun taxmin qilinadigan xabarlarni oldindan shifrlab solishtirish mumkin. Amalda{" "}
        <b>OAEP</b> to'ldirish ishlatiladi. RSA sekin, shuning uchun u odatda faqat simmetrik kalitni uzatish yoki imzo uchun qo'llanadi
        (<b>gibrid sxema</b>).
      </p>
    </>
  );
}
