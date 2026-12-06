/* TORI'S REPAIR SHOP — the 34 boards and repairs (32 + 2 hidden). Text lives in content.js.
 * Compact notation, parsed below:
 *   n: fixed nodes  "P@0,2 O@6,2:hand J@2,2"      (P* power · O* output with how it shows · J* junction)
 *   s: slots        "s1@2,2:SPR,CAP,GEAR"         (which parts fit)
 *   t: traces       "P-s1 s1-s2"                  (where a wire can go)
 *   d: original     "s1=SPR:12 s2=GEAR:1 | P-s1 s1-s2 s2-O"   (the build before it broke)
 *   f: faults       "F1:s1-s2 F1h:J-s3 F2:P-s2 F3:s2 F4:s1 F5:s2 F6:s1"   (F1h = loose, looks connected)
 *   g: goals        "edges O n=3 per=12 at=12 min=100 | steady O v=100 from=3 to=40 | silent O from=0 to=10"
 * Every board is proven by tests: the original passes, the broken start fails, the solver finds the fewest parts. */
(function (root) {
  'use strict';
  var FREE = ['PWR', 'RES', 'CAP', 'GEAR', 'SPR', 'SW'];        // the free trial's parts (spec C2)

  var L = [
    // ---------- spring ----------
    { id: 'spring_01', season: 'spring', order: 1, cust: 'misuk', item: 'watch', free: true, run: 40,
      n: 'P@0,2 O@6,2:hand', s: 's1@2,2:SPR,CAP,GEAR s2@4,2:GEAR,CAP,SPR', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=SPR:12 s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F1:s1-s2', g: 'edges O n=3 per=12' },
    { id: 'spring_02', season: 'spring', order: 2, cust: 'jun', item: 'train', free: true, run: 30,
      n: 'P@0,2 O@6,2:horn', s: 's1@2,2:CAP,SPR,GEAR s2@4,2:GEAR,CAP', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=CAP:3 s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F5:s2', g: 'edges O n=1 at=3 | steady O v=100 from=3' },
    { id: 'spring_03', season: 'spring', order: 3, cust: 'cheolsu', item: 'radio', run: 30, unlock: 'TUBE',
      n: 'P@0,1 O@6,1:speaker', s: 's1@2,1:RES,GEAR,CAP s2@4,1:GEAR,RES,TUBE', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=RES s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F2:P-s2', g: 'steady O v=50' },
    { id: 'spring_04', season: 'spring', order: 4, cust: 'florist', item: 'musicbox', run: 20,
      n: 'P@0,2 O1@6,1:bell O2@6,3:motor', s: 's1@2,1:SPR,CAP s2@2,3:GEAR,TUBE,RES s3@4,1:GEAR,CAP', t: 'P-s1 P-s2 s1-O1 s2-O2 s1-s3 s3-O1',
      d: 's1=SPR:6 s2=GEAR:1 | P-s1 s1-O1 P-s2 s2-O2', f: 'F3:s2', g: 'edges O1 n=3 per=6 | steady O2 v=100' },
    { id: 'spring_05', season: 'spring', order: 5, cust: 'courier', item: 'toaster', run: 24, unlock: 'GAUGE',
      n: 'P@0,2 O@6,2:pop', s: 's1@2,2:CAP,SPR s2@4,2:CAP,SPR,GEAR', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=CAP:6 s2=CAP:6 | P-s1 s1-s2 s2-O', f: 'F4:s1', g: 'edges O n=1 at=12 | steady O v=100 from=12' },
    { id: 'spring_06', season: 'spring', order: 6, cust: 'oldcouple', item: 'fan', run: 30,
      n: 'P@0,2 O@6,2:motor', s: 's1@2,2:RES,GEAR,CAP s2@4,2:GEAR,TUBE,RES', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=RES s2=GEAR:2 | P-s1 s1-s2 s2-O', f: 'F2:P-s2 F5:s1', g: 'steady O v=100' },
    { id: 'spring_07', season: 'spring', order: 7, cust: 'salon', item: 'sewing', run: 36,
      n: 'P@0,2 O@6,2:needle', s: 's1@2,2:SPR,CAP s2@4,2:GEAR,TUBE,CAP', t: 'P-s1 s1-s2 s2-O',
      d: 's1=SPR:8 s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F3:s2', g: 'edges O n=4 per=8 min=100' },
    { id: 'spring_08', season: 'spring', order: 8, cust: 'hall', item: 'hallclock', master: true, run: 40,
      n: 'P@0,2 J@1,2 O1@6,1:bell O2@6,3:hand', s: 's1@3,1:SPR,CAP,GEAR s2@5,1:GEAR,TUBE s3@3,3:SPR,CAP s4@5,3:GEAR,RES',
      t: 'P-J J-s1 J-s3 s1-s2 s2-O1 s3-s4 s4-O2 s1-O1 s3-O2',
      d: 's1=SPR:12 s2=GEAR:1 s3=SPR:4 s4=GEAR:1 | P-J J-s1 s1-s2 s2-O1 J-s3 s3-s4 s4-O2', f: 'F6:s1', g: 'edges O1 n=3 per=12 | edges O2 n=9 per=4' },

    // ---------- summer ----------
    { id: 'summer_01', season: 'summer', order: 9, cust: 'manager', item: 'cassette', run: 30, unlock: 'REL',
      n: 'P@0,2 J@3,2 O1@6,1:motor O2@6,3:motor', s: 's1@1,2:CAP,SPR s2@2,2:CAP,GEAR s3@4,1:REL,GEAR,CAP s4@4,3:GEAR,REL,CAP',
      t: 'P-s1 s1-s2 s2-J J-s3 J-s4 s3-O1 s4-O2 J-O2',
      d: 's1=CAP:5 s2=CAP:5 s3=REL s4=GEAR:1 | P-s1 s1-s2 s2-J J-s3 s3-O1 J-s4 s4-O2', f: 'F3:s4',
      g: 'steady O1 v=100 from=0 to=10 | silent O1 from=10 | silent O2 from=0 to=10 | steady O2 v=100 from=10' },
    { id: 'summer_02', season: 'summer', order: 10, cust: 'student', item: 'handheld', run: 36,
      n: 'P@0,2 O@6,2:lamp', s: 's1@2,2:CAP,GEAR,SPR s2@4,2:SPR,CAP', t: 'P-s1 s1-s2 s2-O P-s2',
      d: 's1=CAP:2 s2=SPR:8 | P-s1 s1-s2 s2-O', f: 'F4:s1', g: 'edges O n=4 at=10 per=8' },
    { id: 'summer_03', season: 'summer', order: 11, cust: 'restaurant', item: 'blender', run: 20,
      n: 'P@0,2 O@6,2:motor', s: 's1@1,2:RES,GEAR,CAP s2@3,2:TUBE,GEAR,RES s3@5,2:GEAR,TUBE', t: 'P-s1 s1-s2 s2-s3 s3-O s1-s3',
      d: 's1=RES s2=TUBE s3=GEAR:1 | P-s1 s1-s2 s2-s3 s3-O', f: 'F1:s1-s2 F3:s3', g: 'steady O v=100' },
    { id: 'summer_04', season: 'summer', order: 12, cust: 'postman', item: 'phone', run: 32,
      n: 'P@0,2 O@6,2:bell', s: 's1@2,2:SPR,CAP s2@4,2:GEAR,TUBE', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=SPR:4 s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F5:s2', g: 'edges O n=7 per=4' },
    { id: 'summer_05', season: 'summer', order: 13, cust: 'pool', item: 'ballast', run: 40, unlock: 'FUSE',
      n: 'P@0,2 O@6,2:lamp', s: 's1@2,2:CAP,SPR s2@4,2:FUSE,GAUGE,GEAR', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=CAP:2 s2=FUSE | P-s1 s1-s2 s2-O', f: 'F4:s1', g: 'edges O n=1 at=2 | steady O v=100 from=2' },
    { id: 'summer_06', season: 'summer', order: 14, cust: 'icecream', item: 'thermo', run: 30,
      n: 'P@0,2 O@6,2:needle', s: 's1@2,2:RES,GEAR s2@4,2:GEAR,GAUGE,RES', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=RES s2=GEAR:1 | P-s1 s1-s2 s2-O', f: 'F3:s2', g: 'steady O v=50' },
    { id: 'summer_07', season: 'summer', order: 15, cust: 'busdriver', item: 'transmitter', run: 30,
      n: 'P@0,2 O@6,2:speaker', s: 's1@2,2:RES,GEAR s2@4,2:FUSE,GAUGE', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=RES s2=FUSE | P-s1 s1-s2 s2-O', f: 'F2:P-s2', g: 'steady O v=50' },
    { id: 'summer_08', season: 'summer', order: 16, cust: 'hall', item: 'amp', master: true, run: 60,
      n: 'P@0,2 O@6,2:speaker', s: 's1@1,2:RES,GEAR s2@3,2:CAP,SPR s3@5,2:TUBE,GEAR,GAUGE', t: 'P-s1 s1-s2 s2-s3 s3-O P-s2',
      d: 's1=RES s2=CAP:6 s3=TUBE | P-s1 s1-s2 s2-s3 s3-O', f: 'F1h:s3-O F4:s2', g: 'edges O n=1 at=6 | steady O v=100 from=6' },

    // ---------- autumn ----------
    { id: 'autumn_01', season: 'autumn', order: 17, cust: 'cinema', item: 'projector', run: 40, unlock: 'MIX',
      n: 'P@0,2 J@1,2 O1@6,1:shutter O2@6,3:lamp', s: 's1@2,1:SPR s2@4,1:GEAR,TUBE s3@2,3:RES,GEAR s4@3,4:RES,CAP s5@4,3:MIX,GAUGE',
      t: 'P-J J-s1 s1-s2 s2-O1 s1-O1 J-s3 s3-s4 s3-s5 s4-s5 s5-O2',
      d: 's1=SPR:12 s2=GEAR:1 s3=RES s4=RES s5=MIX | P-J J-s1 s1-s2 s2-O1 J-s3 s3-s5 s3-s4 s4-s5 s5-O2', f: 'F3:s2',
      g: 'edges O1 n=3 per=12 min=100 | steady O2 v=75' },
    { id: 'autumn_02', season: 'autumn', order: 18, cust: 'bookstore', item: 'phono', run: 30,
      n: 'P@0,2 O@6,2:motor', s: 's1@2,2:RES,GEAR s2@4,2:TUBE,GEAR,GAUGE', t: 'P-s1 s1-s2 s2-O P-s2',
      d: 's1=RES s2=TUBE | P-s1 s1-s2 s2-O', f: 'F5:s2', g: 'steady O v=100' },
    { id: 'autumn_03', season: 'autumn', order: 19, cust: 'manager', item: 'vending', run: 30,
      n: 'P@0,2 J@2,2 O@6,2:coin', s: 's1@1,2:CAP,SPR s2@3,1:REL,GEAR s3@4,2:SW,GAUGE', t: 'P-s1 s1-J J-s2 J-s3 s3-O',
      d: 's1=CAP:5 s2=REL s3=SW:s2 | P-s1 s1-J J-s2 J-s3 s3-O', f: 'F2:P-J F4:s1', g: 'edges O n=1 at=5' },
    { id: 'autumn_04', season: 'autumn', order: 20, cust: 'teacher', item: 'stamp', run: 24, unlock: 'TUNE',
      n: 'P@0,2 J@3,2 O@6,2:stamp', s: 's1@1,2:CAP,TUNE s2@2,2:TUNE,CAP s3@4,1:REL s4@5,2:SW', t: 'P-s1 s1-s2 s2-J J-s3 J-s4 s4-O s1-J',
      d: 's1=CAP:4 s2=TUNE:1 s3=REL s4=SW:s3 | P-s1 s1-s2 s2-J J-s3 J-s4 s4-O', f: 'F4:s1', g: 'edges O n=1 at=6' },
    { id: 'autumn_05', season: 'autumn', order: 21, cust: 'tower', item: 'towerclock', run: 95,
      n: 'P@0,2 O1@6,1:hand O2@6,3:lamp', s: 's1@2,1:SPR,CAP s2@4,1:GEAR,TUBE s3@2,3:RES,GEAR s4@4,3:TUBE,GEAR', t: 'P-s1 s1-s2 s2-O1 s1-O1 P-s3 s3-s4 s4-O2',
      d: 's1=SPR:10 s2=GEAR:1 s3=RES s4=TUBE | P-s1 s1-s2 s2-O1 P-s3 s3-s4 s4-O2', f: 'F6:s1', g: 'edges O1 n=9 per=10 | steady O2 v=100' },
    { id: 'autumn_06', season: 'autumn', order: 22, cust: 'neighbor', item: 'thermostat', run: 30,
      n: 'P@0,2 O@6,2:heater', s: 's1@1,2:CAP,TUNE s2@2,2:CAP,TUNE s3@3,2:CAP,TUNE s4@5,2:REL,GAUGE', t: 'P-s1 s1-s2 s2-s3 s3-s4 s4-O',
      d: 's1=CAP:8 s2=CAP:8 s3=CAP:4 s4=REL | P-s1 s1-s2 s2-s3 s3-s4 s4-O', f: 'F1:s2-s3 F5:s1', g: 'steady O v=100 from=0 to=20 | silent O from=20' },
    { id: 'autumn_07', season: 'autumn', order: 23, cust: 'broadcast', item: 'pa', run: 30,
      n: 'P@0,2 J@2,2 O@6,2:speaker', s: 's1@1,2:CAP,SPR s2@3,1:RES,GEAR s3@3,3:RES,GEAR s5@4,3:GEAR,TUBE s4@5,2:MIX,GAUGE',
      t: 'P-s1 s1-J J-s2 J-s3 s2-s4 s3-s5 s5-s4 s4-O J-s4',
      d: 's1=CAP:4 s2=RES s3=RES s5=GEAR:1 s4=MIX | P-s1 s1-J J-s2 s2-s4 J-s3 s3-s5 s5-s4 s4-O', f: 'F3:s5', g: 'edges O n=1 at=4 | steady O v=100 from=4' },
    { id: 'autumn_08', season: 'autumn', order: 24, cust: 'misuk', item: 'pocketwatch', master: true, run: 40,
      n: 'P@0,2 J@1,2 O1@6,1:hand O2@6,3:bell', s: 's1@2,1:SPR,CAP s2@4,1:GEAR,TUBE s3@2,3:CAP,SPR s4@4,3:TUNE,GAUGE',
      t: 'P-J J-s1 s1-s2 s2-O1 s1-O1 J-s3 s3-s4 s4-O2 s3-O2',
      d: 's1=SPR:12 s2=GEAR:1 s3=CAP:2 s4=TUNE:0 | P-J J-s1 s1-s2 s2-O1 J-s3 s3-s4 s4-O2', f: 'F3:s2 F4:s3',
      g: 'edges O1 n=3 per=12 min=100 | edges O2 n=1 at=3 | steady O2 v=100 from=3' },

    // ---------- winter ----------
    { id: 'winter_01', season: 'winter', order: 25, cust: 'cheolsu', item: 'fatherwatch', run: 20,
      n: 'P@0,2 O@6,2:lid', s: 's1@2,2:CAP,SPR s2@4,2:GAUGE,GEAR', t: 'P-s1 s1-s2 s2-O s1-O',
      d: 's1=CAP:2 s2=GAUGE | P-s1 s1-s2 s2-O', f: 'F5:s2', g: 'edges O n=1 at=2 | steady O v=100 from=2' },
    { id: 'winter_02', season: 'winter', order: 26, cust: 'cafe', item: 'blanket', run: 30,
      n: 'P@0,2 J1@2,2 J2@5,2 O1@6,1:heater O2@6,3:heater', s: 's1@1,2:RES,GEAR s2@3,3:RES,GEAR s3@4,2:MIX,GAUGE',
      t: 'P-s1 s1-J1 J1-s2 J1-s3 s2-s3 s3-J2 J2-O1 J2-O2',
      d: 's1=RES s2=RES s3=MIX | P-s1 s1-J1 J1-s2 J1-s3 s2-s3 s3-J2 J2-O1 J2-O2', f: 'F2:P-O2', g: 'steady O1 v=75 | steady O2 v=75' },
    { id: 'winter_03', season: 'winter', order: 27, cust: 'oldcouple', item: 'boiler', run: 36,
      n: 'P@0,2 J@1,2 O1@6,1:heater O2@6,3:pump', s: 's1@3,1:CAP,TUNE s2@3,3:SPR,CAP s3@5,1:GAUGE,GEAR', t: 'P-J J-s1 s1-s3 s3-O1 s1-O1 J-s2 s2-O2',
      d: 's1=CAP:6 s3=GAUGE s2=SPR:10 | P-J J-s1 s1-s3 s3-O1 J-s2 s2-O2', f: 'F4:s1 F6:s2', g: 'edges O1 n=1 at=6 | steady O1 v=100 from=6 | edges O2 n=3 per=10' },
    { id: 'winter_04', season: 'winter', order: 28, cust: 'florist', item: 'tree', run: 30,
      n: 'P@0,2 J@1,2 O1@6,0:lamp O2@6,2:lamp O3@6,4:lamp', s: 's1@3,0:GAUGE,GEAR s2@3,2:GAUGE,GEAR s3@3,4:SPR,CAP',
      t: 'P-J J-s1 s1-O1 J-s2 s2-O2 J-s3 s3-O3 J-O1 J-O2',
      d: 's1=GAUGE s2=GAUGE s3=SPR:4 | P-J J-s1 s1-O1 J-s2 s2-O2 J-s3 s3-O3', f: 'F1:s2-O2 F1h:J-s3', g: 'steady O1 v=100 | steady O2 v=100 | edges O3 n=7 per=4' },
    { id: 'winter_05', season: 'winter', order: 29, cust: 'dj', item: 'nightradio', run: 60,
      n: 'P@0,2 O1@6,1:speaker O2@6,3:speaker', s: 's1@2,1:RES,GEAR s2@4,1:FUSE,GAUGE s3@3,3:REL,GAUGE', t: 'P-s1 s1-s2 s2-O1 s1-O1 P-s3 s3-O2',
      d: 's1=RES s2=FUSE s3=REL | P-s1 s1-s2 s2-O1 P-s3 s3-O2', f: 'F2:P-O2 F5:s1', g: 'steady O1 v=50 | silent O2' },
    { id: 'winter_06', season: 'winter', order: 30, cust: 'jun', item: 'alarm', run: 30,
      n: 'P@0,2 O@6,2:bell', s: 's1@1,2:CAP,TUNE s2@2,2:CAP,TUNE s3@3,2:SPR,CAP s4@5,2:GEAR,TUBE', t: 'P-s1 s1-s2 s2-s3 s3-s4 s4-O s3-O',
      d: 's1=CAP:8 s2=CAP:4 s3=SPR:12 s4=GEAR:1 | P-s1 s1-s2 s2-s3 s3-s4 s4-O', f: 'F3:s4 F5:s2', g: 'edges O n=1 at=24 min=100' },
    { id: 'winter_07', season: 'winter', order: 31, cust: 'library', item: 'threeclocks', run: 40,
      n: 'P@0,2 J@3,2 O1@6,0:hand O2@6,2:hand O3@6,4:hand', s: 's1@1,2:SPR s2@4,0:GEAR,GAUGE,TUBE s3@4,2:GEAR,GAUGE,TUBE s4@4,4:GEAR,GAUGE,TUBE',
      t: 'P-s1 s1-J J-s2 J-s3 J-s4 s2-O1 s3-O2 s4-O3',
      d: 's1=SPR:12 s2=GEAR:1 s3=GEAR:1 s4=GEAR:1 | P-s1 s1-J J-s2 J-s3 J-s4 s2-O1 s3-O2 s4-O3', f: 'F3:s2 F3:s3 F3:s4',
      g: 'edges O1 n=3 per=12 min=100 | edges O2 n=3 per=12 min=100 | edges O3 n=3 per=12 min=100' },
    { id: 'winter_08', season: 'winter', order: 32, cust: 'tori', item: 'motherclock', master: true, final: true, run: 60,
      n: 'P@0,2 J@1,2 O1@6,0:bell O2@6,2:pendulum O3@6,4:hand', s: 's1@2,0:SPR,CAP s2@4,0:GEAR,TUBE s3@2,2:CAP,TUNE s4@4,2:GAUGE,GEAR s5@2,4:SPR,CAP s6@4,4:TUBE,GEAR',
      t: 'P-J J-s1 s1-s2 s2-O1 s1-O1 J-s3 s3-s4 s4-O2 s3-O2 J-s5 s5-s6 s6-O3',
      d: 's1=SPR:12 s2=GEAR:1 s3=CAP:2 s4=GAUGE s5=SPR:6 s6=TUBE | P-J J-s1 s1-s2 s2-O1 J-s3 s3-s4 s4-O2 J-s5 s5-s6 s6-O3',
      f: 'F1:s5-s6 F2:P-s4 F3:s2 F4:s3 F5:s4 F6:s1',
      g: 'edges O1 n=4 per=12 min=100 | edges O2 n=1 at=2 | steady O2 v=100 from=2 | edges O3 n=9 per=6 min=100' },

    // ---------- hidden ----------
    { id: 'hidden_01', season: 'hidden', order: 33, cust: 'tori', item: 'toolbox', hidden: 'H1', run: 20,
      n: 'P@0,2 O1@6,1:lamp O2@6,3:bell', s: 's1@2,1:GAUGE,GEAR s2@2,3:SPR,CAP s3@4,3:GEAR,TUBE', t: 'P-s1 s1-O1 P-s2 s2-s3 s3-O2',
      d: 's1=GAUGE s2=SPR:8 s3=GEAR:1 | P-s1 s1-O1 P-s2 s2-s3 s3-O2', f: 'F1:P-s1', g: 'steady O1 v=100 | edges O2 n=2 per=8' },
    { id: 'hidden_02', season: 'hidden', order: 34, cust: 'tori', item: 'lighthouse', hidden: 'H2', run: 38,
      n: 'P@0,2 J@1,2 O1@6,1:lamp O2@6,3:horn', s: 's1@3,1:SPR,CAP s2@5,1:GEAR,GAUGE s3@2,3:CAP,TUNE s4@4,3:TUNE,CAP',
      t: 'P-J J-s1 s1-s2 s2-O1 J-s3 s3-s4 s4-O2',
      d: 's1=SPR:5 s2=GEAR:1 s3=CAP:8 s4=TUNE:1 | P-J J-s1 s1-s2 s2-O1 J-s3 s3-s4 s4-O2', f: 'F6:s1 F4:s3',
      g: 'edges O1 n=7 per=5 | edges O2 n=1 at=10 | steady O2 v=100 from=10' }
  ];

  /* ---------- parser ---------- */
  function xy(s) { var p = s.split(','); return { x: +p[0], y: +p[1] }; }
  function parseNodes(str) {
    return str.split(/\s+/).filter(Boolean).map(function (tok) {
      var m = /^([A-Za-z0-9]+)@(\d+,\d+)(?::(\w+))?$/.exec(tok); if (!m) throw new Error('bad node ' + tok);
      var id = m[1], p = xy(m[2]);
      return { id: id, type: id.charAt(0) === 'P' ? 'PWR' : id.charAt(0) === 'O' ? 'OUT' : 'J', x: p.x, y: p.y, show: m[3] || null };
    });
  }
  function parseSlots(str) {
    return str.split(/\s+/).filter(Boolean).map(function (tok) {
      var m = /^(s\d+)@(\d+,\d+):([A-Z,]+)$/.exec(tok); if (!m) throw new Error('bad slot ' + tok);
      var p = xy(m[2]); return { id: m[1], x: p.x, y: p.y, allowed: m[3].split(',') };
    });
  }
  function pairs(str) { return str.split(/\s+/).filter(Boolean).map(function (w) { return w.split('-'); }); }
  function parsePart(tok) { // s1=SPR:12 · s3=SW:s2 · s2=RES
    var m = /^(s\d+)=([A-Z]+)(?::(-?\w+))?$/.exec(tok); if (!m) throw new Error('bad part ' + tok);
    var p = m[3] == null ? null : /^-?\d+$/.test(m[3]) ? +m[3] : m[3];
    return [m[1], { id: m[2], p: p }];
  }
  function parseDef(str) {
    var halves = str.split('|'), parts = {};
    halves[0].split(/\s+/).filter(Boolean).forEach(function (tok) { var r = parsePart(tok); parts[r[0]] = r[1]; });
    return { parts: parts, wires: pairs(halves[1] || '') };
  }
  function parseFaults(str) {
    return str.split(/\s+/).filter(Boolean).map(function (tok) {
      var m = /^(F\d)(h?):(.+)$/.exec(tok); if (!m) throw new Error('bad fault ' + tok);
      var f = { code: m[1], hidden: !!m[2] };
      if (m[1] === 'F1' || m[1] === 'F2') { var ab = m[3].split('-'); f.a = ab[0]; f.b = ab[1]; f.node = ab[1]; }
      else f.node = m[3];
      return f;
    });
  }
  function parseGoals(str) {
    return str.split('|').map(function (g) {
      var tk = g.trim().split(/\s+/), o = { type: tk[0] === 'seq' ? 'seq' : tk[0], n: tk[1] };
      tk.slice(2).forEach(function (kv) {
        var a = kv.split('='), k = { n: 'count', per: 'period' }[a[0]] || a[0];
        o[k] = a[0] === 'pat' ? a[1].split(',').map(Number) : +a[1];
      });
      return o;
    });
  }

  var ITEMS = {}, REPAIRS = [];
  L.forEach(function (r) {
    var item = { id: r.item, nodes: parseNodes(r.n), slots: parseSlots(r.s), traces: pairs(r.t) };
    ITEMS[r.item] = item;
    var def = parseDef(r.d);
    REPAIRS.push({
      id: r.id, season: r.season, order: r.order, cust: r.cust, itemId: r.item, free: !!r.free, master: !!r.master, final: !!r.final, hidden: r.hidden || null,
      // part budget: the original build plus one, so a faithful fix earns ★2 and the shortest build ★3 (spec B3.6)
      budget: Object.keys(def.parts).length + 1, run: r.run, unlock: r.unlock || null, def: def, faults: parseFaults(r.f), goals: parseGoals(r.g),
      src: r
    });
  });
  // a part joins the tray at the repair that introduces it and stays (TUBE · GAUGE in spring, REL · FUSE in summer, MIX · TUNE in autumn)
  var tray = FREE.slice(), UNLOCKS = {};
  REPAIRS.slice().sort(function (a, b) { return a.order - b.order; }).forEach(function (r) {
    if (r.unlock && tray.indexOf(r.unlock) < 0) { tray.push(r.unlock); UNLOCKS[r.unlock] = r.id; }
    r.parts = tray.slice();
  });

  var BY_ID = {}; REPAIRS.forEach(function (r) { BY_ID[r.id] = r; });
  root.TS_REPAIRS = { FREE: FREE, UNLOCKS: UNLOCKS, ITEMS: ITEMS, REPAIRS: REPAIRS, BY_ID: BY_ID, parseGoals: parseGoals };
})(typeof globalThis !== 'undefined' ? globalThis : this);
