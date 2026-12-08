# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: hours-grid.spec.ts >> HoursGrid ar phone frame contains overflow and supports keyboard scrolling
- Location: e2e/hours-grid.spec.ts:7:2

# Error details

```
Error: Document is wider than the 390px viewport

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 390
Received:    638
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e4]:
    - generic [ref=f1e6]:
      - heading "ساعات عمل المنافسين" [level=2] [ref=f1e8]
      - paragraph [ref=f1e9]: التغطية بالساعة من ١١:٠٠ حتى ٠٣:٠٠ · الفجوة المظللة بلا منافسين
    - generic [ref=f1e11]:
      - generic [ref=f1e12]: لا أحد مفتوح بعد ٠١:٠٠
      - table [ref=f1e15]:
        - caption [ref=f1e16]: ساعات عمل المنافسين
        - rowgroup [ref=f1e17]:
          - row [ref=f1e18]:
            - cell [ref=f1e19]
            - columnheader "١١ :٠٠" [ref=f1e20]:
              - text: ١١
              - generic [ref=f1e21]: :٠٠
            - columnheader "١٢ :٠٠" [ref=f1e22]:
              - text: ١٢
              - generic [ref=f1e23]: :٠٠
            - columnheader "١٣ :٠٠" [ref=f1e24]:
              - text: ١٣
              - generic [ref=f1e25]: :٠٠
            - columnheader "١٤ :٠٠" [ref=f1e26]:
              - text: ١٤
              - generic [ref=f1e27]: :٠٠
            - columnheader "١٥ :٠٠" [ref=f1e28]:
              - text: ١٥
              - generic [ref=f1e29]: :٠٠
            - columnheader "١٦ :٠٠" [ref=f1e30]:
              - text: ١٦
              - generic [ref=f1e31]: :٠٠
            - columnheader "١٧ :٠٠" [ref=f1e32]:
              - text: ١٧
              - generic [ref=f1e33]: :٠٠
            - columnheader "١٨ :٠٠" [ref=f1e34]:
              - text: ١٨
              - generic [ref=f1e35]: :٠٠
            - columnheader "١٩ :٠٠" [ref=f1e36]:
              - text: ١٩
              - generic [ref=f1e37]: :٠٠
            - columnheader "٢٠ :٠٠" [ref=f1e38]:
              - text: ٢٠
              - generic [ref=f1e39]: :٠٠
            - columnheader "٢١ :٠٠" [ref=f1e40]:
              - text: ٢١
              - generic [ref=f1e41]: :٠٠
            - columnheader "٢٢ :٠٠" [ref=f1e42]:
              - text: ٢٢
              - generic [ref=f1e43]: :٠٠
            - columnheader "٢٣ :٠٠" [ref=f1e44]:
              - text: ٢٣
              - generic [ref=f1e45]: :٠٠
            - columnheader "٠٠ :٠٠" [ref=f1e46]:
              - text: ٠٠
              - generic [ref=f1e47]: :٠٠
            - columnheader "٠١ :٠٠" [ref=f1e48]:
              - text: ٠١
              - generic [ref=f1e49]: :٠٠
            - columnheader "٠٢ :٠٠" [ref=f1e50]:
              - text: ٠٢
              - generic [ref=f1e51]: :٠٠
        - rowgroup [ref=f1e52]:
          - row [ref=f1e53]:
            - rowheader "غريدل آند كو" [ref=f1e54]
            - cell "مغلق" [ref=f1e55]
            - cell "مفتوح" [ref=f1e58]
            - cell "مفتوح" [ref=f1e61]
            - cell "مفتوح" [ref=f1e64]
            - cell "مفتوح" [ref=f1e67]
            - cell "مفتوح" [ref=f1e70]
            - cell "مفتوح" [ref=f1e73]
            - cell "مفتوح" [ref=f1e76]
            - cell "مفتوح" [ref=f1e79]
            - cell "مفتوح" [ref=f1e82]
            - cell "مفتوح" [ref=f1e85]
            - cell "مفتوح" [ref=f1e88]
            - cell "مفتوح" [ref=f1e91]
            - cell "مفتوح" [ref=f1e94]
            - cell "مغلق، فجوة" [ref=f1e97]
            - cell "مغلق، فجوة" [ref=f1e100]
          - row [ref=f1e103]:
            - rowheader "بيت سماش العليا" [ref=f1e104]
            - cell "مغلق" [ref=f1e105]
            - cell "مغلق" [ref=f1e108]
            - cell "مفتوح" [ref=f1e111]
            - cell "مفتوح" [ref=f1e114]
            - cell "مفتوح" [ref=f1e117]
            - cell "مفتوح" [ref=f1e120]
            - cell "مفتوح" [ref=f1e123]
            - cell "مفتوح" [ref=f1e126]
            - cell "مفتوح" [ref=f1e129]
            - cell "مفتوح" [ref=f1e132]
            - cell "مفتوح" [ref=f1e135]
            - cell "مفتوح" [ref=f1e138]
            - cell "مفتوح" [ref=f1e141]
            - cell "مفتوح" [ref=f1e144]
            - cell "مغلق، فجوة" [ref=f1e147]
            - cell "مغلق، فجوة" [ref=f1e150]
          - row [ref=f1e153]:
            - rowheader "ستاك آند بن" [ref=f1e154]
            - cell "مغلق" [ref=f1e155]
            - cell "مفتوح" [ref=f1e158]
            - cell "مفتوح" [ref=f1e161]
            - cell "مفتوح" [ref=f1e164]
            - cell "مفتوح" [ref=f1e167]
            - cell "مفتوح" [ref=f1e170]
            - cell "مفتوح" [ref=f1e173]
            - cell "مفتوح" [ref=f1e176]
            - cell "مفتوح" [ref=f1e179]
            - cell "مفتوح" [ref=f1e182]
            - cell "مفتوح" [ref=f1e185]
            - cell "مفتوح" [ref=f1e188]
            - cell "مفتوح" [ref=f1e191]
            - cell "مغلق" [ref=f1e194]
            - cell "مغلق، فجوة" [ref=f1e197]
            - cell "مغلق، فجوة" [ref=f1e200]
          - row [ref=f1e203]:
            - rowheader "كوبر غريل" [ref=f1e204]
            - cell "مغلق" [ref=f1e205]
            - cell "مغلق" [ref=f1e208]
            - cell "مغلق" [ref=f1e211]
            - cell "مغلق" [ref=f1e214]
            - cell "مغلق" [ref=f1e217]
            - cell "مفتوح" [ref=f1e220]
            - cell "مفتوح" [ref=f1e223]
            - cell "مفتوح" [ref=f1e226]
            - cell "مفتوح" [ref=f1e229]
            - cell "مفتوح" [ref=f1e232]
            - cell "مفتوح" [ref=f1e235]
            - cell "مفتوح" [ref=f1e238]
            - cell "مفتوح" [ref=f1e241]
            - cell "مفتوح" [ref=f1e244]
            - cell "مغلق، فجوة" [ref=f1e247]
            - cell "مغلق، فجوة" [ref=f1e250]
          - row [ref=f1e253]:
            - rowheader "لين ٩ برجر" [ref=f1e254]
            - cell "مغلق" [ref=f1e255]
            - cell "مفتوح" [ref=f1e258]
            - cell "مفتوح" [ref=f1e261]
            - cell "مفتوح" [ref=f1e264]
            - cell "مفتوح" [ref=f1e267]
            - cell "مفتوح" [ref=f1e270]
            - cell "مفتوح" [ref=f1e273]
            - cell "مفتوح" [ref=f1e276]
            - cell "مفتوح" [ref=f1e279]
            - cell "مفتوح" [ref=f1e282]
            - cell "مفتوح" [ref=f1e285]
            - cell "مفتوح" [ref=f1e288]
            - cell "مفتوح" [ref=f1e291]
            - cell "مغلق" [ref=f1e294]
            - cell "مغلق، فجوة" [ref=f1e297]
            - cell "مغلق، فجوة" [ref=f1e300]
          - row [ref=f1e303]:
            - rowheader "سيدار باتي" [ref=f1e304]
            - cell "مغلق" [ref=f1e305]
            - cell "مغلق" [ref=f1e308]
            - cell "مفتوح" [ref=f1e311]
            - cell "مفتوح" [ref=f1e314]
            - cell "مفتوح" [ref=f1e317]
            - cell "مفتوح" [ref=f1e320]
            - cell "مفتوح" [ref=f1e323]
            - cell "مفتوح" [ref=f1e326]
            - cell "مفتوح" [ref=f1e329]
            - cell "مفتوح" [ref=f1e332]
            - cell "مفتوح" [ref=f1e335]
            - cell "مفتوح" [ref=f1e338]
            - cell "مفتوح" [ref=f1e341]
            - cell "مفتوح" [ref=f1e344]
            - cell "مغلق، فجوة" [ref=f1e347]
            - cell "مغلق، فجوة" [ref=f1e350]
          - row [ref=f1e353]:
            - rowheader "موقعك المقترح" [ref=f1e354]
            - cell "مغلق" [ref=f1e355]
            - cell "مغلق" [ref=f1e358]
            - cell "مغلق" [ref=f1e361]
            - cell "مغلق" [ref=f1e364]
            - cell "مغلق" [ref=f1e367]
            - cell "مغلق" [ref=f1e370]
            - cell "مغلق" [ref=f1e373]
            - cell "مفتوح" [ref=f1e376]
            - cell "مفتوح" [ref=f1e379]
            - cell "مفتوح" [ref=f1e382]
            - cell "مفتوح" [ref=f1e385]
            - cell "مفتوح" [ref=f1e388]
            - cell "مفتوح" [ref=f1e391]
            - cell "مفتوح" [ref=f1e394]
            - cell "مفتوح" [ref=f1e397]
            - cell "مفتوح" [ref=f1e400]
  - generic [ref=f1e403]:
    - generic [ref=f1e405]:
      - heading "فترات عمل متقطعة" [level=2] [ref=f1e407]
      - paragraph [ref=f1e408]: مثال بدون صف مميز أو فجوة
    - table [ref=f1e412]:
      - caption [ref=f1e413]: فترات العمل اليومية
      - rowgroup [ref=f1e414]:
        - row [ref=f1e415]:
          - cell [ref=f1e416]
          - columnheader "١١ :٠٠" [ref=f1e417]:
            - text: ١١
            - generic [ref=f1e418]: :٠٠
          - columnheader "١٢ :٠٠" [ref=f1e419]:
            - text: ١٢
            - generic [ref=f1e420]: :٠٠
          - columnheader "١٣ :٠٠" [ref=f1e421]:
            - text: ١٣
            - generic [ref=f1e422]: :٠٠
          - columnheader "١٤ :٠٠" [ref=f1e423]:
            - text: ١٤
            - generic [ref=f1e424]: :٠٠
          - columnheader "١٥ :٠٠" [ref=f1e425]:
            - text: ١٥
            - generic [ref=f1e426]: :٠٠
          - columnheader "١٦ :٠٠" [ref=f1e427]:
            - text: ١٦
            - generic [ref=f1e428]: :٠٠
          - columnheader "١٧ :٠٠" [ref=f1e429]:
            - text: ١٧
            - generic [ref=f1e430]: :٠٠
          - columnheader "١٨ :٠٠" [ref=f1e431]:
            - text: ١٨
            - generic [ref=f1e432]: :٠٠
          - columnheader "١٩ :٠٠" [ref=f1e433]:
            - text: ١٩
            - generic [ref=f1e434]: :٠٠
          - columnheader "٢٠ :٠٠" [ref=f1e435]:
            - text: ٢٠
            - generic [ref=f1e436]: :٠٠
          - columnheader "٢١ :٠٠" [ref=f1e437]:
            - text: ٢١
            - generic [ref=f1e438]: :٠٠
          - columnheader "٢٢ :٠٠" [ref=f1e439]:
            - text: ٢٢
            - generic [ref=f1e440]: :٠٠
          - columnheader "٢٣ :٠٠" [ref=f1e441]:
            - text: ٢٣
            - generic [ref=f1e442]: :٠٠
      - rowgroup [ref=f1e443]:
        - row [ref=f1e444]:
          - rowheader "غريدل آند كو" [ref=f1e445]
          - cell "مغلق" [ref=f1e446]
          - cell "مفتوح" [ref=f1e449]
          - cell "مفتوح" [ref=f1e452]
          - cell "مفتوح" [ref=f1e455]
          - cell "مغلق" [ref=f1e458]
          - cell "مغلق" [ref=f1e461]
          - cell "مغلق" [ref=f1e464]
          - cell "مفتوح" [ref=f1e467]
          - cell "مفتوح" [ref=f1e470]
          - cell "مفتوح" [ref=f1e473]
          - cell "مفتوح" [ref=f1e476]
          - cell "مفتوح" [ref=f1e479]
          - cell "مغلق" [ref=f1e482]
        - row [ref=f1e485]:
          - rowheader "كوبر غريل" [ref=f1e486]
          - cell "مغلق" [ref=f1e487]
          - cell "مغلق" [ref=f1e490]
          - cell "مغلق" [ref=f1e493]
          - cell "مغلق" [ref=f1e496]
          - cell "مغلق" [ref=f1e499]
          - cell "مفتوح" [ref=f1e502]
          - cell "مفتوح" [ref=f1e505]
          - cell "مفتوح" [ref=f1e508]
          - cell "مفتوح" [ref=f1e511]
          - cell "مفتوح" [ref=f1e514]
          - cell "مفتوح" [ref=f1e517]
          - cell "مفتوح" [ref=f1e520]
          - cell "مغلق" [ref=f1e523]
  - region "عينة OpenUI" [ref=f1e526]:
    - generic [ref=f1e529]:
      - generic [ref=f1e530]: لا أحد مفتوح بعد ٠١:٠٠
      - table [ref=f1e533]:
        - caption [ref=f1e534]: ساعات عمل المنافسين
        - rowgroup [ref=f1e535]:
          - row [ref=f1e536]:
            - cell [ref=f1e537]
            - columnheader "١١ :٠٠" [ref=f1e538]:
              - text: ١١
              - generic [ref=f1e539]: :٠٠
            - columnheader "١٢ :٠٠" [ref=f1e540]:
              - text: ١٢
              - generic [ref=f1e541]: :٠٠
            - columnheader "١٣ :٠٠" [ref=f1e542]:
              - text: ١٣
              - generic [ref=f1e543]: :٠٠
            - columnheader "١٤ :٠٠" [ref=f1e544]:
              - text: ١٤
              - generic [ref=f1e545]: :٠٠
            - columnheader "١٥ :٠٠" [ref=f1e546]:
              - text: ١٥
              - generic [ref=f1e547]: :٠٠
            - columnheader "١٦ :٠٠" [ref=f1e548]:
              - text: ١٦
              - generic [ref=f1e549]: :٠٠
            - columnheader "١٧ :٠٠" [ref=f1e550]:
              - text: ١٧
              - generic [ref=f1e551]: :٠٠
            - columnheader "١٨ :٠٠" [ref=f1e552]:
              - text: ١٨
              - generic [ref=f1e553]: :٠٠
            - columnheader "١٩ :٠٠" [ref=f1e554]:
              - text: ١٩
              - generic [ref=f1e555]: :٠٠
            - columnheader "٢٠ :٠٠" [ref=f1e556]:
              - text: ٢٠
              - generic [ref=f1e557]: :٠٠
            - columnheader "٢١ :٠٠" [ref=f1e558]:
              - text: ٢١
              - generic [ref=f1e559]: :٠٠
            - columnheader "٢٢ :٠٠" [ref=f1e560]:
              - text: ٢٢
              - generic [ref=f1e561]: :٠٠
            - columnheader "٢٣ :٠٠" [ref=f1e562]:
              - text: ٢٣
              - generic [ref=f1e563]: :٠٠
            - columnheader "٠٠ :٠٠" [ref=f1e564]:
              - text: ٠٠
              - generic [ref=f1e565]: :٠٠
            - columnheader "٠١ :٠٠" [ref=f1e566]:
              - text: ٠١
              - generic [ref=f1e567]: :٠٠
            - columnheader "٠٢ :٠٠" [ref=f1e568]:
              - text: ٠٢
              - generic [ref=f1e569]: :٠٠
        - rowgroup [ref=f1e570]:
          - row [ref=f1e571]:
            - rowheader "غريدل آند كو" [ref=f1e572]
            - cell "مغلق" [ref=f1e573]
            - cell "مفتوح" [ref=f1e576]
            - cell "مفتوح" [ref=f1e579]
            - cell "مفتوح" [ref=f1e582]
            - cell "مفتوح" [ref=f1e585]
            - cell "مفتوح" [ref=f1e588]
            - cell "مفتوح" [ref=f1e591]
            - cell "مفتوح" [ref=f1e594]
            - cell "مفتوح" [ref=f1e597]
            - cell "مفتوح" [ref=f1e600]
            - cell "مفتوح" [ref=f1e603]
            - cell "مفتوح" [ref=f1e606]
            - cell "مفتوح" [ref=f1e609]
            - cell "مفتوح" [ref=f1e612]
            - cell "مغلق، فجوة" [ref=f1e615]
            - cell "مغلق، فجوة" [ref=f1e618]
          - row [ref=f1e621]:
            - rowheader "بيت سماش العليا" [ref=f1e622]
            - cell "مغلق" [ref=f1e623]
            - cell "مغلق" [ref=f1e626]
            - cell "مفتوح" [ref=f1e629]
            - cell "مفتوح" [ref=f1e632]
            - cell "مفتوح" [ref=f1e635]
            - cell "مفتوح" [ref=f1e638]
            - cell "مفتوح" [ref=f1e641]
            - cell "مفتوح" [ref=f1e644]
            - cell "مفتوح" [ref=f1e647]
            - cell "مفتوح" [ref=f1e650]
            - cell "مفتوح" [ref=f1e653]
            - cell "مفتوح" [ref=f1e656]
            - cell "مفتوح" [ref=f1e659]
            - cell "مفتوح" [ref=f1e662]
            - cell "مغلق، فجوة" [ref=f1e665]
            - cell "مغلق، فجوة" [ref=f1e668]
          - row [ref=f1e671]:
            - rowheader "ستاك آند بن" [ref=f1e672]
            - cell "مغلق" [ref=f1e673]
            - cell "مفتوح" [ref=f1e676]
            - cell "مفتوح" [ref=f1e679]
            - cell "مفتوح" [ref=f1e682]
            - cell "مفتوح" [ref=f1e685]
            - cell "مفتوح" [ref=f1e688]
            - cell "مفتوح" [ref=f1e691]
            - cell "مفتوح" [ref=f1e694]
            - cell "مفتوح" [ref=f1e697]
            - cell "مفتوح" [ref=f1e700]
            - cell "مفتوح" [ref=f1e703]
            - cell "مفتوح" [ref=f1e706]
            - cell "مفتوح" [ref=f1e709]
            - cell "مغلق" [ref=f1e712]
            - cell "مغلق، فجوة" [ref=f1e715]
            - cell "مغلق، فجوة" [ref=f1e718]
          - row [ref=f1e721]:
            - rowheader "كوبر غريل" [ref=f1e722]
            - cell "مغلق" [ref=f1e723]
            - cell "مغلق" [ref=f1e726]
            - cell "مغلق" [ref=f1e729]
            - cell "مغلق" [ref=f1e732]
            - cell "مغلق" [ref=f1e735]
            - cell "مفتوح" [ref=f1e738]
            - cell "مفتوح" [ref=f1e741]
            - cell "مفتوح" [ref=f1e744]
            - cell "مفتوح" [ref=f1e747]
            - cell "مفتوح" [ref=f1e750]
            - cell "مفتوح" [ref=f1e753]
            - cell "مفتوح" [ref=f1e756]
            - cell "مفتوح" [ref=f1e759]
            - cell "مفتوح" [ref=f1e762]
            - cell "مغلق، فجوة" [ref=f1e765]
            - cell "مغلق، فجوة" [ref=f1e768]
          - row [ref=f1e771]:
            - rowheader "لين ٩ برجر" [ref=f1e772]
            - cell "مغلق" [ref=f1e773]
            - cell "مفتوح" [ref=f1e776]
            - cell "مفتوح" [ref=f1e779]
            - cell "مفتوح" [ref=f1e782]
            - cell "مفتوح" [ref=f1e785]
            - cell "مفتوح" [ref=f1e788]
            - cell "مفتوح" [ref=f1e791]
            - cell "مفتوح" [ref=f1e794]
            - cell "مفتوح" [ref=f1e797]
            - cell "مفتوح" [ref=f1e800]
            - cell "مفتوح" [ref=f1e803]
            - cell "مفتوح" [ref=f1e806]
            - cell "مفتوح" [ref=f1e809]
            - cell "مغلق" [ref=f1e812]
            - cell "مغلق، فجوة" [ref=f1e815]
            - cell "مغلق، فجوة" [ref=f1e818]
          - row [ref=f1e821]:
            - rowheader "سيدار باتي" [ref=f1e822]
            - cell "مغلق" [ref=f1e823]
            - cell "مغلق" [ref=f1e826]
            - cell "مفتوح" [ref=f1e829]
            - cell "مفتوح" [ref=f1e832]
            - cell "مفتوح" [ref=f1e835]
            - cell "مفتوح" [ref=f1e838]
            - cell "مفتوح" [ref=f1e841]
            - cell "مفتوح" [ref=f1e844]
            - cell "مفتوح" [ref=f1e847]
            - cell "مفتوح" [ref=f1e850]
            - cell "مفتوح" [ref=f1e853]
            - cell "مفتوح" [ref=f1e856]
            - cell "مفتوح" [ref=f1e859]
            - cell "مفتوح" [ref=f1e862]
            - cell "مغلق، فجوة" [ref=f1e865]
            - cell "مغلق، فجوة" [ref=f1e868]
          - row [ref=f1e871]:
            - rowheader "موقعك المقترح" [ref=f1e872]
            - cell "مغلق" [ref=f1e873]
            - cell "مغلق" [ref=f1e876]
            - cell "مغلق" [ref=f1e879]
            - cell "مغلق" [ref=f1e882]
            - cell "مغلق" [ref=f1e885]
            - cell "مغلق" [ref=f1e888]
            - cell "مغلق" [ref=f1e891]
            - cell "مفتوح" [ref=f1e894]
            - cell "مفتوح" [ref=f1e897]
            - cell "مفتوح" [ref=f1e900]
            - cell "مفتوح" [ref=f1e903]
            - cell "مفتوح" [ref=f1e906]
            - cell "مفتوح" [ref=f1e909]
            - cell "مفتوح" [ref=f1e912]
            - cell "مفتوح" [ref=f1e915]
            - cell "مفتوح" [ref=f1e918]
```

# Test source

```ts
  39  | 	if ((await docsRoot.count()) > 0) {
  40  | 		await expect.poll(() => inlineEdges(docsRoot), { message: `DocsLayout on ${context}` }).toEqual(fullEdges);
  41  | 		const variant = await docsRoot.getAttribute("data-layout-variant");
  42  | 		const sidebar = docsRoot.locator(":scope > .sl-sidebar");
  43  | 		const rail = docsRoot.locator(":scope > .sl-rail");
  44  | 		if (width >= 1024) {
  45  | 			await expect(sidebar, `Sidebar visible on ${context}`).toBeVisible();
  46  | 			const sideEdges = await inlineEdges(sidebar);
  47  | 			expect(sideEdges.start, `Sidebar start on ${context}`).toBe(fullEdges.start);
  48  | 			expect(Math.round(Math.abs(sideEdges.end - sideEdges.start)), `Sidebar width on ${context}`).toBe(248);
  49  | 			if (width >= 1280 && variant === "article") {
  50  | 				await expect(rail, `Rail visible on ${context}`).toBeVisible();
  51  | 				const railEdges = await inlineEdges(rail);
  52  | 				expect(railEdges.end, `Rail end on ${context}`).toBe(fullEdges.end);
  53  | 				expect(Math.round(Math.abs(railEdges.end - railEdges.start)), `Rail width on ${context}`).toBe(240);
  54  | 				const mainEdges = await inlineEdges(main);
  55  | 				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(
  56  | 					width - 248 - 240,
  57  | 				);
  58  | 			} else {
  59  | 				if (variant === "article") await expect(rail, `Rail hidden on ${context}`).toBeHidden();
  60  | 				const mainEdges = await inlineEdges(main);
  61  | 				expect(Math.round(Math.abs(mainEdges.end - mainEdges.start)), `Main width on ${context}`).toBe(width - 248);
  62  | 			}
  63  | 		} else {
  64  | 			await expect(sidebar, `Sidebar hidden on ${context}`).toBeHidden();
  65  | 			await expect.poll(() => inlineEdges(main), { message: `Mobile main on ${context}` }).toEqual(fullEdges);
  66  | 		}
  67  | 		return;
  68  | 	}
  69  | 
  70  | 	if ((await main.getAttribute("data-layout")) === "full") {
  71  | 		await expect.poll(() => inlineEdges(main), { message: `Full-width main on ${context}` }).toEqual(fullEdges);
  72  | 		const expectedGutter = width >= 1024 ? "24px" : "16px";
  73  | 		const padding = await main.evaluate((element) => {
  74  | 			const style = getComputedStyle(element);
  75  | 			return { start: style.paddingInlineStart, end: style.paddingInlineEnd };
  76  | 		});
  77  | 		expect(padding, `Full-width gutters on ${context}`).toEqual({ start: expectedGutter, end: expectedGutter });
  78  | 		return;
  79  | 	}
  80  | 
  81  | 	throw new Error(
  82  | 		`Expected [data-layout="docs"] or main[data-layout="full"] on ${context}; non-builder pages must use the D50 full-width shell.`,
  83  | 	);
  84  | }
  85  | 
  86  | export type PreviewDirection = "ltr" | "rtl";
  87  | export type PreviewLocale = "en" | "ar";
  88  | export type PreviewTheme = "light" | "dark";
  89  | export type PreviewState = {
  90  | 	locale: PreviewLocale;
  91  | 	direction: PreviewDirection;
  92  | 	theme: PreviewTheme;
  93  | };
  94  | 
  95  | export async function openPreview(page: Page, state: PreviewState, route = "/") {
  96  | 	const query = new URLSearchParams({ locale: state.locale, dir: state.direction, theme: state.theme });
  97  | 	await page.goto(`${route}?${query.toString()}`);
  98  | 	await page.evaluate(() => document.fonts.ready);
  99  | 	await expect(page.locator("html")).toHaveAttribute("lang", state.locale);
  100 | 	await expect(page.locator("html")).toHaveAttribute("dir", state.direction);
  101 | 	await expect(page.locator("html")).toHaveAttribute("data-theme", state.theme);
  102 | 	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  103 | }
  104 | 
  105 | export async function capturePreviewScreenshots(
  106 | 	page: Page,
  107 | 	testInfo: TestInfo,
  108 | 	name: string,
  109 | 	widths: readonly number[] = [1440, 390],
  110 | ) {
  111 | 	await page.evaluate(() => document.fonts.ready);
  112 | 	await expect(page.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
  113 | 	const screenshotDirectory = join(process.cwd(), "test-results", "screenshots");
  114 | 	await mkdir(screenshotDirectory, { recursive: true });
  115 | 	const original = page.viewportSize();
  116 | 	for (const width of widths) {
  117 | 		await page.setViewportSize({ width, height: 900 });
  118 | 		await expect
  119 | 			.poll(() =>
  120 | 				page
  121 | 					.locator(".component-card__specimen")
  122 | 					.evaluateAll((elements) => elements.every((element) => element.getAttribute("data-scaled") === "true")),
  123 | 			)
  124 | 			.toBe(true);
  125 | 		const screenshot = await page.screenshot({ animations: "disabled", caret: "hide", fullPage: true });
  126 | 		const filename = `${name}-${width}.png`;
  127 | 		await writeFile(join(screenshotDirectory, filename), screenshot);
  128 | 		await testInfo.attach(filename, { body: screenshot, contentType: "image/png" });
  129 | 	}
  130 | 	if (original) await page.setViewportSize(original);
  131 | }
  132 | 
  133 | export async function expectNoHorizontalScroll(page: Page) {
  134 | 	await page.setViewportSize({ width: 390, height: 844 });
  135 | 	const dimensions = await page.evaluate(() => ({
  136 | 		viewport: document.documentElement.clientWidth,
  137 | 		content: document.documentElement.scrollWidth,
  138 | 	}));
> 139 | 	expect(dimensions.content, `Document is wider than the ${dimensions.viewport}px viewport`).toBeLessThanOrEqual(
      |                                                                                             ^ Error: Document is wider than the 390px viewport
  140 | 		dimensions.viewport,
  141 | 	);
  142 | }
  143 | 
  144 | export async function waitForAnimationsToSettle(page: Page) {
  145 | 	await expect(page.locator('.stream-reveal[data-shown="false"]')).toHaveCount(0);
  146 | 	await Promise.all(
  147 | 		page.frames().map(async (frame) => {
  148 | 			if (frame.url().startsWith("http")) {
  149 | 				const isReference = await frame.evaluate(() => Boolean(window.frameElement?.closest(".reference-viewer")));
  150 | 				if (!isReference) {
  151 | 					await expect(frame.locator("html")).toHaveAttribute("data-hydrated", "true");
  152 | 				}
  153 | 			}
  154 | 			await expect(frame.locator("[data-starting-style], [data-ending-style]")).toHaveCount(0);
  155 | 			await frame.evaluate(async () => {
  156 | 				const isFiniteRunningAnimation = (animation: Animation) => {
  157 | 					if (animation.playState !== "running" || animation.playbackRate === 0) return false;
  158 | 					const timing = animation.effect?.getTiming();
  159 | 					return timing !== undefined && Number.isFinite(timing.iterations);
  160 | 				};
  161 | 
  162 | 				for (let pass = 0; pass < 3; pass++) {
  163 | 					const pending = document.getAnimations().filter(isFiniteRunningAnimation);
  164 | 					if (pending.length === 0) return;
  165 | 					await Promise.allSettled(pending.map((animation) => animation.finished));
  166 | 				}
  167 | 			});
  168 | 		}),
  169 | 	);
  170 | }
  171 | 
  172 | export async function expectAccessible(page: Page) {
  173 | 	await waitForAnimationsToSettle(page);
  174 | 	const results = await new AxeBuilder({ page }).analyze();
  175 | 	expect(results.violations).toEqual([]);
  176 | }
  177 | 
  178 | export async function expectThemeFocusRing(page: Page, theme: PreviewTheme) {
  179 | 	await page.keyboard.press("Tab");
  180 | 	const ring = await page.evaluate(() => {
  181 | 		const active = document.activeElement;
  182 | 		if (!active) return null;
  183 | 		const style = getComputedStyle(active);
  184 | 		return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor };
  185 | 	});
  186 | 	const expectedColor = theme === "light" ? "rgb(1, 105, 204)" : "rgb(2, 133, 255)";
  187 | 	expect(ring).toEqual({ width: "2px", offset: "2px", color: expectedColor });
  188 | }
  189 | 
```