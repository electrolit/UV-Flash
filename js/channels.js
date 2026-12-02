/* Adapted from UV5-RM-MOD, GPL-3.0. See THIRD_PARTY.md. */
import {planMessageUpdate} from './message-plan.js';
import {WorkspaceHistory} from './workspace-history.js';
(()=>{

const UK_CSV = "Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,DtcsPolarity,RxDtcsCode,CrossMode,Mode,TStep,Skip,Power,Comment,URCALL,RPT1CALL,RPT2CALL,DVCODE,Bands,BandList\r\n1,AIR 119.725,119.725000,off,0.000000,,,,,,,,AM,,,,Frequency supplied by user,,,,,AIRBAND,AIRBAND=AIR|THAMES VTS=VTS|PMR446=PMR|HAM FM=HAM|LONDON REPEATERS=RPT\r\n2,VTS BARRIER,156.700000,off,0.000000,,,,,,,,FM,,,,Ch 14 Barrier sector,,,,,THAMES VTS,\r\n3,VTS RIVER,156.425000,off,0.000000,,,,,,,,FM,,,,Ch 68 River sector,,,,,THAMES VTS,\r\n4,VTS ESTUARY,156.475000,off,0.000000,,,,,,,,FM,,,,Ch 69 Estuary sector,,,,,THAMES VTS,\r\n5,PMR 01,446.006250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 1,,,,,PMR446,\r\n6,PMR 02,446.018750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 2,,,,,PMR446,\r\n7,PMR 03,446.031250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 3,,,,,PMR446,\r\n8,PMR 04,446.043750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 4,,,,,PMR446,\r\n9,PMR 05,446.056250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 5,,,,,PMR446,\r\n10,PMR 06,446.068750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 6,,,,,PMR446,\r\n11,PMR 07,446.081250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 7,,,,,PMR446,\r\n12,PMR 08,446.093750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 8,,,,,PMR446,\r\n13,PMR 09,446.106250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 9,,,,,PMR446,\r\n14,PMR 10,446.118750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 10,,,,,PMR446,\r\n15,PMR 11,446.131250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 11,,,,,PMR446,\r\n16,PMR 12,446.143750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 12,,,,,PMR446,\r\n17,PMR 13,446.156250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 13,,,,,PMR446,\r\n18,PMR 14,446.168750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 14,,,,,PMR446,\r\n19,PMR 15,446.181250,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 15,,,,,PMR446,\r\n20,PMR 16,446.193750,,0.000000,,,,,,,,NFM,,,,PMR446 analogue channel 16,,,,,PMR446,\r\n21,2M FM CALL,145.500000,off,0.000000,,,,,,,,NFM,,,,UK 2 m FM calling,,,,,HAM FM,\r\n22,70CM FM CALL,433.500000,off,0.000000,,,,,,,,NFM,,,,UK 70 cm FM calling,,,,,HAM FM,\r\n23,GB3LG,430.987500,off,0.000000,,,,,,,,NFM,,,,Stratford analogue repeater output,,,,,LONDON REPEATERS,\r\n24,GB3LV,430.862500,off,0.000000,,,,,,,,NFM,,,,North London analogue repeater output,,,,,LONDON REPEATERS,\r\n25,GB3NL,145.775000,off,0.000000,,,,,,,,NFM,,,,North London analogue repeater output,,,,,LONDON REPEATERS,\r\n26,GB3BK,430.900000,off,0.000000,,,,,,,,NFM,,,,Bromley analogue repeater output,,,,,LONDON REPEATERS,\r\n";
const BUILTIN_CSV = "Location,Name,Frequency,Duplex,Offset,Tone,rToneFreq,cToneFreq,DtcsCode,DtcsPolarity,RxDtcsCode,CrossMode,Mode,TStep,Skip,Power,Comment,URCALL,RPT1CALL,RPT2CALL,DVCODE\r\n1,WX LV,162.550000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA WXL36 Red Mtn (Las Vegas Valley) - PRIMARY,,,,\r\n2,WX POTOSI,162.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA WNG634 Mt Potosi (W Clark / S Nye Co),,,,\r\n3,WX3,162.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA weather channel 3 (travel),,,,\r\n4,WX4,162.425000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA weather channel 4 (travel),,,,\r\n5,WX5,162.450000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA weather channel 5 (travel),,,,\r\n6,WX6,162.500000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA weather channel 6 (travel),,,,\r\n7,WX7,162.525000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NOAA weather channel 7 (travel),,,,\r\n8,AIR GUARD,121.500000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Aircraft emergency / ELT guard frequency,,,,\r\n9,AIR SAR,123.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Search and rescue air-to-ground,,,,\r\n10,MARINE 16,156.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Marine distress/calling - Lake Mead NPS monitors,,,,\r\n11,MARINE 09,156.450000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Marine boater calling channel,,,,\r\n12,GMRS 20,462.675000,,0.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,REACT/travelers emergency channel (GMRS license to TX),,,,\r\n13,HAM CALL,146.520000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,2m national simplex calling (ham license to TX),,,,\r\n14,LVMPD 9,158.790000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Ch 9 Administration [logged tone 77.0],,,,\r\n15,LVMPD 9 RU,158.850000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural admin (repeat of Ch 9) [logged tone 173.8],,,,\r\n16,LVMPD 10,159.135000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Ch 10 Tactical 1 [logged tone D223N],,,,\r\n17,LVMPD 12,153.965000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Ch 12 car-to-car / STR Mt Charleston [logged tone D411N],,,,\r\n18,LVMPD INFO,154.770000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Metro Info (Arden Peak) [logged tone 77.0],,,,\r\n19,LVMPD INF2,159.150000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Metro Info (Gass Peak) - also NTAC21 [logged tone 77.0],,,,\r\n20,LVMPD MAC,153.995000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,VHF MAC countywide (Angel/Frenchman/Potosi) [logged tone D311N],,,,\r\n21,LVMPD TAC,155.595000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Tactical simplex [logged tone 173.8],,,,\r\n22,LVMPD HELO,156.030000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Helicopter ops & Search and Rescue,,,,\r\n23,LVMPD STR,152.727500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Specialty Traffic Response main [logged tone 173.8],,,,\r\n24,ICALL CC,155.145000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Interop I-Call (linked 8CALL90) / NDEM EOC 1 [logged tone 203.5],,,,\r\n25,ITAC1,154.265000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,\"I-TAC1 / VFIRE22 / NDF White 2 (Potosi, Virgin Pk) [logged tone 156.7]\",,,,\r\n26,ITAC2,154.280000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,I-TAC2 / VFIRE21 / NDF White 1 (Arden Peak) [logged tone 156.7],,,,\r\n27,ITAC3,154.295000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,\"I-TAC3 / VFIRE23 / NDF White 3 (Angel, Xmas Tree) [logged tone 156.7]\",,,,\r\n28,ITAC4,156.075000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,I-TAC4 (Frenchman Mountain) [logged tone 156.7],,,,\r\n29,NLEMA,155.655000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Nevada Law Enforcement Mutual Aid,,,,\r\n30,VLAW31,155.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National law mutual aid (LLEMA),,,,\r\n31,VLAW32,155.482500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National law interop [logged tone 156.7],,,,\r\n32,NDEM EOC2,155.715000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV Div of Emergency Management EOC 2,,,,\r\n33,VMED28,155.340000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,\"NEVCORD 1 / EMS-hospital, air-ground primary\",,,,\r\n34,VMED29,155.347500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,NEVCORD 2 / EMS-hospital alternate,,,,\r\n35,VCALL10,155.752500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National VHF interop calling [logged tone 156.7],,,,\r\n36,VTAC11,151.137500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National VHF interop tac [logged tone 156.7],,,,\r\n37,VTAC12,154.452500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National VHF interop tac [logged tone 156.7],,,,\r\n38,VTAC13,158.737500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National VHF interop tac [logged tone 156.7],,,,\r\n39,VTAC14,159.472500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National VHF interop tac [logged tone 156.7],,,,\r\n40,VFIRE24,154.272500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National fire interop [logged tone 156.7],,,,\r\n41,VFIRE25,154.287500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National fire interop [logged tone 156.7],,,,\r\n42,VFIRE26,154.302500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,National fire interop [logged tone 156.7],,,,\r\n43,UCALL40,453.212500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National UHF interop calling [logged tone 156.7],,,,\r\n44,UTAC41,453.462500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National UHF interop tac [logged tone 156.7],,,,\r\n45,UTAC42,453.712500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National UHF interop tac [logged tone 156.7],,,,\r\n46,UTAC43,453.862500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,National UHF interop tac [logged tone 156.7],,,,\r\n47,NCALL1,151.070000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide calling 1 [logged tone 156.7],,,,\r\n48,NCALL2,151.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide calling 2 [logged tone 156.7],,,,\r\n49,NCALL3,159.420000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Calling 3 - Beacon Hill & Mesquite sites [logged tone 156.7],,,,\r\n50,NCALL4,151.085000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Calling 4 - Frenchman Mountain site [logged tone 156.7],,,,\r\n51,NTAC01,151.205000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Beacon Hill site [logged tone 156.7],,,,\r\n52,NTAC02,151.265000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n53,NTAC03,151.310000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n54,NTAC04,151.272500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Statewide [logged tone 156.7],,,,\r\n55,NTAC05,151.355000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n56,NTAC06/07,151.430000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Beacon Hill site [logged tone 156.7],,,,\r\n57,NTAC08,153.785000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Frenchman Mountain site [logged tone 156.7],,,,\r\n58,NTAC09,153.845000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n59,NTAC10,153.875000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n60,NTAC11,153.905000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n61,NTAC12,153.920000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n62,NTAC13/14,158.752500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Statewide [logged tone 156.7],,,,\r\n63,NTAC15,158.760000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n64,NTAC16,159.015000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n65,NTAC17,159.045000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Frenchman Mountain site [logged tone 156.7],,,,\r\n66,NTAC18,159.052500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Statewide [logged tone 156.7],,,,\r\n67,NTAC19,159.075000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Statewide [logged tone 156.7],,,,\r\n68,NTAC20,159.082500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Statewide [logged tone 156.7],,,,\r\n69,NTAC22,159.180000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Mesquite site [logged tone 156.7],,,,\r\n70,NTAC23,159.247500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Statewide [logged tone 156.7],,,,\r\n71,NHP ANGEL,155.190000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Angel Peak (US-95 NW) & Spirit Mtn (Laughlin) [logged tone 151.4],,,,\r\n72,NHP APEX A,151.010000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Apex Peak (I-15 NE) [logged tone 151.4],,,,\r\n73,NHP APEX B,154.175000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Apex Peak (I-15 NE) [logged tone 151.4],,,,\r\n74,NHP ARDN A,154.415000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Arden Peak (SE LV) - also Mesquite Fire Tac [logged tone 151.4],,,,\r\n75,NHP ARDN B,155.070000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Arden Peak (SE LV) [logged tone 151.4],,,,\r\n76,NHP BEACON,155.790000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Beacon Hill (I-15 NE of Glendale) [logged tone 151.4],,,,\r\n77,NHP POTO A,154.942500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Low Potosi (NV-160 SW) [logged tone 151.4],,,,\r\n78,NHP POTO B,155.452500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Low Potosi (NV-160 SW) [logged tone 151.4],,,,\r\n79,NHP WSTG A,151.130000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Westgate (3000 Paradise Rd) [logged tone 151.4],,,,\r\n80,NHP WSTG B,154.182500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,2.50,,5.0W,Westgate (3000 Paradise Rd) [logged tone 151.4],,,,\r\n81,NHP WSTG C,154.310000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Westgate (3000 Paradise Rd) [logged tone 151.4],,,,\r\n82,CCFD ROLL,154.370000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,CCFD all-station roll call [logged tone 146.2],,,,\r\n83,CCFD F7,154.340000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural Fire 7 dispatch (103.5 Potosi / 162.2 Virgin Pk),,,,\r\n84,CCFD F71,159.030000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural Fire 71 dispatch - Bunkerville,,,,\r\n85,CCFD F75,150.995000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural Fire 75 dispatch - Searchlight [logged tone 118.8],,,,\r\n86,CCFD F8 GP,158.970000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural Fire 8 dispatch (Gass Peak) [logged tone 131.8],,,,\r\n87,CCFD F8 IS,154.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Rural Fire 8 dispatch (Indian Springs) [logged tone 131.8],,,,\r\n88,CCFD PAGE,154.430000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Rural fire paging (Valley rebroadcast of F7) [logged tone 123.0],,,,\r\n89,CCFD PAGE2,152.007500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,2.50,,5.0W,Rural fire paging [logged tone 71.9],,,,\r\n90,MESQ FD,155.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Mesquite Fire dispatch [logged tone 71.9],,,,\r\n91,NDF RPT,158.895000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV Div of Forestry repeaters (multiple tones),,,,\r\n92,NDF RED1,159.345000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NDF Red Net 1 fire tac,,,,\r\n93,NDF RED2,158.865000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NDF Red Net 2 crew net,,,,\r\n94,NDF RED3,159.375000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NDF Red Net 3 (State Parks),,,,\r\n95,NELLIS FC1,173.587500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,Nellis AFB fire & crash (older entry),,,,\r\n96,NELLIS FC2,173.837500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,Nellis AFB fire & crash (older entry),,,,\r\n97,LVICC A2G,166.762500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,Las Vegas Interagency air-to-ground 23 primary,,,,\r\n98,LVICC A2G2,166.875000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Las Vegas air-to-ground 08 secondary,,,,\r\n99,LVICC A2A,123.675000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Las Vegas air-to-air 1 primary,,,,\r\n100,LVICC A2A2,120.525000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Air-to-air 2 / NTTR firefighting aircraft,,,,\r\n101,NIFC TAC1,168.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National wildland fire tactical 1,,,,\r\n102,NIFC TAC2,168.200000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National wildland fire tactical 2,,,,\r\n103,NIFC TAC3,168.600000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National wildland fire tactical 3,,,,\r\n104,NIFC GUARD,168.625000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National fire Air Guard (emergency),,,,\r\n105,NIFC NFF,168.650000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,National Flight Following,,,,\r\n106,BLM SONV,173.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,BLM Southern Nevada district repeaters [logged tone 114.8],,,,\r\n107,BLM SOA,171.675000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV BLM scene of action (analog) [logged tone 114.8],,,,\r\n108,BLM TAC2,164.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV BLM Tac 2 [logged tone 114.8],,,,\r\n109,BLM TAC3,172.750000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV BLM Tac 3 [logged tone 114.8],,,,\r\n110,GOV COM1,163.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,BLM gov common 1 / wild horse roundup 1,,,,\r\n111,GOV COM2,168.350000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,BLM gov common 2 / wild horse roundup 2,,,,\r\n112,REDROCK T,168.225000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Red Rock Canyon NCA tactical [logged tone 156.7],,,,\r\n113,REDROCK A,171.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Red Rock Canyon NCA admin [logged tone 114.8],,,,\r\n114,REDROCK 3,172.525000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Red Rock Canyon NCA [logged tone 114.8],,,,\r\n115,MTCHAR LE,170.387500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,BLM Mount Charleston law enforcement [logged tone 141.3],,,,\r\n116,POTOSI EX,166.962500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,5.0W,\"BLM \"\"Potosi Ext\"\" (NPS zone) [logged tone 192.8]\",,,,\r\n117,HTNF SPRNG,172.275000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Forest Service - Spring Mountains NRA,,,,\r\n118,HTNF SOA,168.775000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Humboldt-Toiyabe NF scene of action,,,,\r\n119,LM LE PERK,167.125000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead law net - Mount Perkins [logged tone 123.0],,,,\r\n120,LM LE WILS,170.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead law net - Mount Wilson [logged tone 107.2],,,,\r\n121,LM LE SCRB,168.250000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead law net - Scrub Peak,,,,\r\n122,LM OPS,171.775000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead ops (Grand Wash/Perkins/Virgin Pk),,,,\r\n123,LM OPS PRK,172.600000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead ops - Mount Perkins,,,,\r\n124,LM OPS WIL,166.300000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Lake Mead ops - Mount Wilson,,,,\r\n125,NDOW BOAT,151.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,NV Dept of Wildlife boating safety [logged tone 79.7],,,,\r\n126,CAP 1,148.125000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Civil Air Patrol statewide primary [logged tone 146.2],,,,\r\n127,CAP 2,148.150000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Civil Air Patrol statewide secondary / Nellis flight line [logged tone 118.8],,,,\r\n128,NELLIS 1,148.075000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n129,NELLIS 2,148.175000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n130,NELLIS 3,148.300000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n131,NELLIS 4,148.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n132,NELLIS 5,148.450000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n133,NELLIS OP1,148.525000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis base ops (older entry),,,,\r\n134,NELLIS OP2,148.545000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis base ops (older entry),,,,\r\n135,NELLIS 6,148.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n136,NELLIS 7,149.265000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n137,NELLIS 8,149.300000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Nellis flight line (older entry),,,,\r\n138,CC EMA,158.940000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Clark County Emergency Management [logged tone 103.5],,,,\r\n139,CC DETENT,158.880000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Clark County Detention Center [logged tone D411N],,,,\r\n140,CC JUV DET,154.055000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Clark County Juvenile Detention [logged tone D703N],,,,\r\n141,JUV DET U,453.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Juvenile Detention Center (UHF) [logged tone 167.9],,,,\r\n142,JUSTICE SC,460.075000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Regional Justice Center security [logged tone 94.8],,,,\r\n143,MESQ PD,154.845000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Mesquite Police (OLD entry - may be inactive) [logged tone 131.8],,,,\r\n144,MOHAVE SO,155.640000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Mohave Co AZ Sheriff (heard near Laughlin) [logged tone 192.8],,,,\r\n145,AZ DPS,460.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,AZ DPS District 1 Kingman (near Laughlin) [logged tone 100.0],,,,\r\n146,ADOT ENF,154.905000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,AZ DOT motor carrier enforcement [logged tone 100.0],,,,\r\n147,CC DPW,154.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Clark County Public Works,,,,\r\n148,BC PW,154.040000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Boulder City Public Works,,,,\r\n149,MESQ PW,153.755000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Mesquite Public Works [logged tone 123.0],,,,\r\n150,SNWA LV,151.025000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,SNWA reclamation (Las Vegas) [logged tone 203.5],,,,\r\n151,SNWA BC,155.745000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,SNWA reclamation (Boulder City) [logged tone D023N],,,,\r\n152,SWGAS BLK,153.635000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Southwest Gas - Black Mountain [logged tone 151.4],,,,\r\n153,SWGAS SUN,153.695000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Southwest Gas - Frenchman Mountain [logged tone 151.4],,,,\r\n154,SWGAS SPR,153.035000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Southwest Gas - Spring Mountain Rd [logged tone 151.4],,,,\r\n155,SWGAS LAU,153.342500,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,2.50,,5.0W,Southwest Gas - Laughlin,,,,\r\n156,OVERTON PD,452.625000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Overton Power District #5 (Mesquite),,,,\r\n157,LV WASTEW,451.325000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,City of LV water pollution control [logged tone D263N],,,,\r\n158,UP ROAD,160.515000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,UP AAR 27 road ch - Cima/Caliente/BMI/Mead Lk subs,,,,\r\n159,UP 40,160.710000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 40,,,,\r\n160,UP 41,160.725000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 41,,,,\r\n161,UP 42,160.740000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 42,,,,\r\n162,UP 46,160.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 46,,,,\r\n163,UP 47,160.815000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 47,,,,\r\n164,UP 48,160.830000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 48,,,,\r\n165,UP 49,160.845000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 49,,,,\r\n166,UP 55,160.935000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,LV terminal local 55,,,,\r\n167,UP ARDEN,161.115000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,Arden Yard,,,,\r\n168,LAS ATIS,132.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,ATIS,,,,\r\n169,LAS CLR,118.000000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Clearance delivery,,,,\r\n170,LAS GND W,121.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ground (west of 01/19),,,,\r\n171,LAS GND E,121.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ground (east of 01/19),,,,\r\n172,LAS GMETER,133.725000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ground metering,,,,\r\n173,LAS TWR 25,119.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Tower rwys 07/25,,,,\r\n174,LAS TWR 19,118.750000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Tower rwys 01/19,,,,\r\n175,LAS HELO,123.825000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,LAS helicopter control,,,,\r\n176,LAS APP SW,125.600000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Approach SW,,,,\r\n177,LAS APPDEP,125.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Approach/Departure,,,,\r\n178,LAS APP NW,125.025000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,\"Approach/Departure, Class B NW\",,,,\r\n179,LAS APP NE,119.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,\"Approach, Class B NE\",,,,\r\n180,LAS CLB SE,118.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Class B SE,,,,\r\n181,LAS DEP NE,133.950000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,\"Departure, Class B NE\",,,,\r\n182,LAS DEP SW,125.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,\"Departure, Class B SW\",,,,\r\n183,LAS FINAL,135.000000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Final approach,,,,\r\n184,LAS VFR FN,120.450000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,VFR final,,,,\r\n185,LAS RAMPAB,124.400000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ramp A/B/C gates,,,,\r\n186,LAS RAMPDE,127.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ramp D/E gates & cargo,,,,\r\n187,LAS RAMPMT,126.975000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Ramp metering,,,,\r\n188,LV FSS,122.350000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Flight Service Station,,,,\r\n189,LA CTR 16,124.625000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Los Angeles Center sector 16,,,,\r\n190,LA CTR 34,132.625000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Los Angeles Center sector 34,,,,\r\n191,AMC,130.650000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Air Mobility Command,,,,\r\n192,SF RADIO,128.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,ARINC San Francisco Radio,,,,\r\n193,JANET,118.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,\"EG&G \"\"Janet\"\" ops / Desert Rock CTAF\",,,,\r\n194,SWA DISP,131.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Southwest dispatch,,,,\r\n195,SWA OPS,131.875000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Southwest ops & maintenance,,,,\r\n196,ALLEGIANT,129.825000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Allegiant weight & balance,,,,\r\n197,AA OPS,131.775000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,American ops,,,,\r\n198,DELTA OPS,131.450000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Delta ops,,,,\r\n199,UNITED OPS,129.500000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,United ops,,,,\r\n200,ALASKA OPS,132.000000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Alaska ops,,,,\r\n201,FRONTIER,130.075000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Frontier ops,,,,\r\n202,SPIRIT,130.525000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Spirit ops,,,,\r\n203,FEDEX,131.925000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,FedEx ops,,,,\r\n204,VGT ATIS,118.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas ATIS,,,,\r\n205,VGT CLR,124.000000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas clearance,,,,\r\n206,VGT GND,121.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas ground,,,,\r\n207,VGT TWR 1,125.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas tower 1,,,,\r\n208,VGT TWR 2,119.150000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas tower 2,,,,\r\n209,VGT UNICOM,122.950000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,North Las Vegas unicom,,,,\r\n210,NEL APP,118.125000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis approach / VGT approach,,,,\r\n211,NEL CLR,120.900000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis clearance,,,,\r\n212,NEL GND,121.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis ground,,,,\r\n213,NEL TWR,132.550000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis tower,,,,\r\n214,NEL DEP,135.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis departure,,,,\r\n215,CREECH TWR,118.300000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Creech AFB tower/ground,,,,\r\n216,NTTR RNG W,119.350000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,NTTR range control west,,,,\r\n217,MORMN MESA,126.650000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Nellis exercise - Mormon Mesa,,,,\r\n218,HND AWOS,120.775000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Henderson Exec weather,,,,\r\n219,HND TWR,125.100000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Henderson Exec tower/CTAF,,,,\r\n220,HND GND,127.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Henderson Exec ground,,,,\r\n221,HND CLR,135.350000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Henderson Exec clearance,,,,\r\n222,BVU AWOS,118.475000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Boulder City weather,,,,\r\n223,BVU UNICOM,122.700000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Boulder City unicom,,,,\r\n224,KDRA ASOS,119.675000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Desert Rock (Mercury) weather,,,,\r\n225,KDRA UNIC,122.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Desert Rock unicom,,,,\r\n226,MERCURY AP,126.300000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Mercury approach / coordination,,,,\r\n227,HELO A2A,123.025000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,National helicopter air-to-air,,,,\r\n228,HELO CC,123.800000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Clark County helicopter air control,,,,\r\n229,HELO CC2,126.025000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Clark County helicopter air-to-air,,,,\r\n230,MAVERICK,129.725000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Maverick helicopter tours (Strip),,,,\r\n231,MAVERICK2,133.050000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Maverick helicopters (Henderson),,,,\r\n232,SUNDANCE1,130.750000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Sundance helicopter ramp,,,,\r\n233,SUNDANCE2,129.600000,off,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,AM,5.00,,5.0W,Sundance helicopters,,,,\r\n234,SKY/ARES,147.180000,+,0.600000,DTCS,88.5,88.5,244,NN,244,Tone->Tone,FM,5.00,,5.0W,K7CCN Angel Peak - Clark Co ARES/RACES (SKYWARN),,,,\r\n235,ARES LAUGH,147.180000,+,0.600000,Tone,127.3,127.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K7CCN Spirit Mtn (Laughlin) ARES,,,,\r\n236,ARES BEACN,145.300000,-,0.600000,DTCS,88.5,88.5,244,NN,244,Tone->Tone,FM,5.00,,5.0W,K7CCN Beacon Hill (Moapa) ARES/RACES,,,,\r\n237,LV EOC,146.910000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,K7UGE City of Las Vegas EOC,,,,\r\n238,WESTGATE,146.940000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,K7UGE Westgate,,,,\r\n239,NELLIS ARC,147.060000,+,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KC7TMC Apex Peak (Nellis ARC),,,,\r\n240,ANGEL PK,147.360000,+,0.600000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Angel Peak,,,,\r\n241,HI POTOSI,146.880000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7HXO High Potosi (Intermountain),,,,\r\n242,RED MTN,147.945000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7HXO Red Mtn (Boulder City),,,,\r\n243,BLUE DIAM,147.000000,+,0.600000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N7ARR Blue Diamond,,,,\r\n244,WIN SYS,146.970000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KB6XN Sahara & Buffalo (WIN),,,,\r\n245,KB6XN 145,145.250000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KB6XN Sahara & Buffalo,,,,\r\n246,CENT HILLS,147.210000,+,0.600000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Centennial Hills,,,,\r\n247,SUNRISE MR,146.670000,-,0.600000,Tone,136.5,136.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7CYC Sunrise Manor,,,,\r\n248,NLV,145.460000,-,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KE7ZHN North Las Vegas,,,,\r\n249,HENDERSON,145.390000,-,0.600000,Tone,114.8,114.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7IVK Downtown Henderson,,,,\r\n250,ANTHEM,145.280000,-,0.600000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7SCA Sun City Anthem,,,,\r\n251,MOAPA,147.390000,+,0.600000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7MVR Beacon Hill (Moapa Valley ARC),,,,\r\n252,CC SIMPLX,146.415000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Clark County simplex,,,,\r\n253,N7MLF 222,223.920000,-,1.600000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Coyote Springs (input assumed std -1.6),,,,\r\n254,W7EB 222,224.480000,-,1.600000,Tone,110.9,110.9,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Low Potosi (input assumed std -1.6),,,,\r\n255,N8NDI 222,224.500000,-,1.600000,Tone,156.7,156.7,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Las Vegas (input assumed std -1.6),,,,\r\n256,N7RSL 222,224.540000,-,1.600000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Tropical & Ann Rd,,,,\r\n257,ARES RED M,447.325000,-,3.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K7CCN Red Mtn Boulder City ARES/RACES,,,,\r\n258,HEN H1,447.925000,-,5.000000,Tone,156.7,156.7,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Low Potosi (Henderson ARC),,,,\r\n259,HEN H2,449.850000,-,5.000000,Tone,131.8,131.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Angel Peak (203.5 also listed),,,,\r\n260,HEN H3,447.725000,-,5.000000,Tone,114.8,114.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Mission Hills,,,,\r\n261,HEN H4,446.475000,-,5.000000,Tone,156.7,156.7,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Blue Diamond Hill,,,,\r\n262,HEN H5,449.925000,-,5.000000,Tone,156.7,156.7,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Pahrump Valley,,,,\r\n263,HEN H6,445.525000,-,5.000000,Tone,91.5,91.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Henderson City Hall,,,,\r\n264,HEN B1,446.500000,-,5.000000,Tone,156.7,156.7,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7HEN Red Mtn Boulder City,,,,\r\n265,NELLIS 449,449.875000,-,5.000000,Tone,127.3,127.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KC7TMC Apex Peak,,,,\r\n266,TNP ANGEL,448.575000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Angel Peak,,,,\r\n267,TNP SUNCST,448.675000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Suncoast,,,,\r\n268,TNP SPIRIT,448.700000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Spirit Mtn (Laughlin),,,,\r\n269,TNP SCRUB,448.725000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Scrub Peak (Mesquite),,,,\r\n270,TNP OPAL,448.800000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Opal Mtn (Boulder City),,,,\r\n271,TNP LOPOT,449.250000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB6TNP Low Potosi,,,,\r\n272,HXO MESQ,448.020000,-,5.000000,Tone,136.5,136.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7HXO Mesquite Airport,,,,\r\n273,HXO RED M,449.100000,-,5.000000,Tone,136.5,136.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7HXO Red Mountain,,,,\r\n274,HXO HIPOT,449.175000,-,5.000000,Tone,136.5,136.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7HXO High Potosi,,,,\r\n275,OQF LOPOT,449.400000,-,5.000000,Tone,136.5,136.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7OQF Low Potosi,,,,\r\n276,N6DD HIPOT,449.000000,-,5.000000,Tone,131.8,131.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N6DD High Potosi,,,,\r\n277,YES LOPOT,448.400000,-,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WB7YES Low Potosi (127.3 also listed),,,,\r\n278,TND ANGEL,449.500000,-,5.000000,Tone,146.2,146.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N7TND Angel Peak,,,,\r\n279,SIN ANGEL,448.325000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Angel Peak (mixed FM/P25),,,,\r\n280,SIN LOPOT,449.700000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Low Potosi (mixed FM/P25),,,,\r\n281,SIN LONE,445.400000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Lone Mountain,,,,\r\n282,SIN CH 1,420.850000,+,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Centennial Hills 1 (mixed FM/P25),,,,\r\n283,SIN CH 2,445.975000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N4NJJ Centennial Hills 2 (mixed FM/P25),,,,\r\n284,LVMS,445.375000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,LV Motor Speedway (mixed FM/P25),,,,\r\n285,WESTGT 2,447.200000,-,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,K7UGE Westgate 2,,,,\r\n286,WESTGT 3,448.500000,-,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,NFM,5.00,,5.0W,K7UGE Westgate 3,,,,\r\n287,WIN BD,447.950000,-,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K6JSI Blue Diamond WIN (input listed 442.925),,,,\r\n288,N7ARR BD,447.000000,-,5.000000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N7ARR Blue Diamond,,,,\r\n289,MTN VIEW,447.300000,-,3.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,KG7SS Mountain View Hospital,,,,\r\n290,SUN CTY SM,447.475000,-,5.000000,Tone,110.9,110.9,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7SCS Sun City Summerlin,,,,\r\n291,FREMONT,448.075000,-,5.000000,Tone,127.3,127.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,\"WN9ANF The D, Fremont St\",,,,\r\n292,K7RSW HEN,448.875000,-,5.000000,Tone,114.8,114.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K7RSW Henderson (mixed FM/P25),,,,\r\n293,K7GIO HEN,445.800000,-,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K7GIO Henderson (mixed FM/P25),,,,\r\n294,ANTHEM 445,445.680000,-,5.000000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,WA7SCA Henderson Anthem,,,,\r\n295,N6YKE ANTH,446.125000,-,5.000000,Tone,146.2,146.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N6YKE Henderson Anthem,,,,\r\n296,AA7SC ANTH,446.350000,-,5.000000,Tone,127.3,127.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,AA7SC Henderson Anthem,,,,\r\n297,WATER ST,446.625000,-,5.000000,DTCS,88.5,88.5,754,NN,754,Tone->Tone,FM,5.00,,5.0W,N7YOR Henderson Water St,,,,\r\n298,K7ILO LV,446.275000,-,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,K7ILO Alexander & Buffalo,,,,\r\n299,SUNRISE 44,446.875000,-,5.000000,Tone,114.8,114.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N7RMK Sunrise Manor,,,,\r\n300,AZ CHARLIE,445.875000,-,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,W7JCA Arizona Charlie's,,,,\r\n301,N7HWM LV,445.200000,-,5.000000,Tone,127.3,127.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,N7HWM Las Vegas,,,,\r\n302,NX7R ITIN,420.625000,+,5.000000,DTCS,88.5,88.5,754,NN,754,Tone->Tone,FM,5.00,,5.0W,NX7R itinerant (mixed FM/DMR),,,,\r\n303,NX7R NLV,445.625000,+,5.000000,DTCS,88.5,88.5,754,NN,754,Tone->Tone,FM,5.00,,5.0W,NX7R Cannery (TX 450.625 may be blocked),,,,\r\n304,HAM UHF SX,446.000000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,70cm national simplex calling,,,,\r\n305,FRS 1,462.562500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 1,,,,\r\n306,FRS 2,462.587500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 2,,,,\r\n307,FRS 3,462.612500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 3,,,,\r\n308,FRS 4,462.637500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 4,,,,\r\n309,FRS 5,462.662500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 5,,,,\r\n310,FRS 6,462.687500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 6,,,,\r\n311,FRS 7,462.712500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,6.25,,5.0W,FRS/GMRS 7,,,,\r\n312,FRS 8,467.562500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 8 (0.5 W max),,,,\r\n313,FRS 9,467.587500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 9 (0.5 W max),,,,\r\n314,FRS 10,467.612500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 10 (0.5 W max),,,,\r\n315,FRS 11,467.637500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 11 (0.5 W max),,,,\r\n316,FRS 12,467.662500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 12 (0.5 W max),,,,\r\n317,FRS 13,467.687500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 13 (0.5 W max),,,,\r\n318,FRS 14,467.712500,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,6.25,,0.5W,FRS 14 (0.5 W max),,,,\r\n319,FRS 15,462.550000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 15,,,,\r\n320,FRS 16,462.575000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 16,,,,\r\n321,FRS 17,462.600000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 17,,,,\r\n322,FRS 18,462.625000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 18,,,,\r\n323,FRS 19,462.650000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 19,,,,\r\n324,FRS 20,462.675000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 20 (emergency/travel),,,,\r\n325,FRS 21,462.700000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 21,,,,\r\n326,FRS 22,462.725000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,FRS/GMRS 22,,,,\r\n327,KYLE CYN,462.550000,+,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Kyle Canyon Rd,,,,\r\n328,ANGEL 550,462.550000,+,5.000000,Tone,107.2,107.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Angel Peak,,,,\r\n329,HEND 550,462.550000,+,5.000000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,\"Henderson \"\"Area 27\"\"\",,,,\r\n330,MTCHAR 550,462.550000,+,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Mt Charleston (Kyle Canyon),,,,\r\n331,SUNCTY 550,462.550000,+,5.000000,DTCS,88.5,88.5,205,NN,205,Tone->Tone,FM,5.00,,5.0W,Sun City Summerlin,,,,\r\n332,LAKES 575,462.575000,+,5.000000,Tone,123.0,123.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,The Lakes,,,,\r\n333,ANGEL 575,462.575000,+,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Angel Peak (county comms bldg),,,,\r\n334,NLV 600,462.600000,+,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,LDS Deseret Industries NLV,,,,\r\n335,BLUDIA 600,462.600000,+,5.000000,Tone,162.2,162.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Blue Diamond,,,,\r\n336,HIPOT 625,462.625000,+,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,High Potosi 1,,,,\r\n337,SUMTPC 650,462.650000,+,5.000000,Tone,206.5,206.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Summerlin TPC,,,,\r\n338,SUMMR 650,462.650000,+,5.000000,Tone,250.3,250.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Summerlin,,,,\r\n339,BEARCM 650,462.650000,+,5.000000,Tone,82.5,82.5,023,NN,023,Tone->Tone,FM,5.00,,5.0W,BearCom (Russell & Arville),,,,\r\n340,HIPOT 675,462.675000,+,5.000000,Tone,162.2,162.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,High Potosi 2,,,,\r\n341,LOPOT 700,462.700000,+,5.000000,Tone,100.0,100.0,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Low Potosi (Tri-State bldg),,,,\r\n342,LONE 700,462.700000,+,5.000000,Tone,162.2,162.2,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Lone Mountain,,,,\r\n343,LONE 725,462.725000,+,5.000000,Tone,131.8,131.8,023,NN,023,Tone->Tone,FM,5.00,,5.0W,Lone Mountain,,,,\r\n344,TEMPLE 725,462.725000,+,5.000000,Tone,141.3,141.3,023,NN,023,Tone->Tone,FM,5.00,,5.0W,LDS Las Vegas Temple (D411N also),,,,\r\n345,MURS 1,151.820000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,2.0W,MURS 1,,,,\r\n346,MURS 2,151.880000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,2.0W,MURS 2,,,,\r\n347,MURS 3,151.940000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,NFM,5.00,,2.0W,MURS 3,,,,\r\n348,MURS 4,154.570000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,2.0W,MURS 4 (Blue Dot),,,,\r\n349,MURS 5,154.600000,,0.000000,,88.5,88.5,023,NN,023,Tone->Tone,FM,5.00,,2.0W,MURS 5 (Green Dot),,,,\r\n";
const DCS_CODES = ["023", "025", "026", "031", "032", "036", "043", "047", "051", "053", "054", "065", "071", "072", "073", "074", "114", "115", "116", "122", "125", "131", "132", "134", "143", "145", "152", "155", "156", "162", "165", "172", "174", "205", "212", "223", "225", "226", "243", "244", "245", "246", "251", "252", "255", "261", "263", "265", "266", "271", "274", "306", "311", "315", "325", "331", "332", "343", "346", "351", "356", "364", "365", "371", "411", "412", "413", "423", "431", "432", "445", "446", "452", "454", "455", "462", "464", "465", "466", "503", "506", "516", "523", "526", "532", "546", "565", "606", "612", "624", "627", "631", "632", "645", "654", "662", "664", "703", "712", "723", "731", "732", "734", "743", "754"];
const CTCSS_CODES = [670, 693, 719, 744, 770, 797, 825, 854, 885, 915, 948, 974, 1000, 1035, 1072, 1109, 1148, 1188, 1230, 1273, 1318, 1365, 1413, 1462, 1514, 1567, 1598, 1622, 1655, 1679, 1713, 1738, 1773, 1799, 1835, 1862, 1899, 1928, 1966, 1995, 2035, 2065, 2107, 2181, 2257, 2291, 2336, 2418, 2503, 2541];
const MAX_CHANNELS = 1000, REC = 32, SECTOR_CH = 128;
// Band records sit in the spare slots after the last channel; the firmware reads them from there.
const BAND_SLOT = 1000, MAX_BANDS = 16, BAND_MARK = 0x42, RECORDS = BAND_SLOT + MAX_BANDS, TABLE_BYTES = RECORDS * REC;
const OLD_TABLE_BYTES = MAX_CHANNELS * REC;
const REQUIRED = ["Location", "Name", "Frequency", "Duplex", "Offset", "Tone", "rToneFreq", "cToneFreq", "DtcsCode", "DtcsPolarity", "RxDtcsCode", "Mode", "Skip", "Power", "Comment"];
const CSV_HEADER = ["Location", "Name", "Frequency", "Duplex", "Offset", "Tone", "rToneFreq", "cToneFreq", "DtcsCode", "DtcsPolarity", "RxDtcsCode", "CrossMode", "Mode", "TStep", "Skip", "Power", "Comment", "URCALL", "RPT1CALL", "RPT2CALL", "DVCODE"];
// Transmit plan built into the firmware. Outside it the radio shows TX PROHIBITED.
const TX_PLAN = [[16000000, 560000000], [740000000, 1120000000]];
// The bands the radio used to have built in, by channel number. Used for lists that don't carry
// bands yet: the Clark County list, and radios that haven't been written from this page.
const CLARK_BANDS = [
  { name: "WEATHER", short: "WX", ranges: [[1, 7]] },
  { name: "POLICE FIRE EMS", short: "PD/FD", ranges: [[14, 105]] },
  { name: "FED & GOV", short: "FED", ranges: [[106, 146]] },
  { name: "UTILITIES", short: "UTIL", ranges: [[147, 157]] },
  { name: "RAILROAD", short: "RAIL", ranges: [[158, 167]] },
  { name: "AIR TRAFFIC", short: "AIR", ranges: [[168, 233]] },
  { name: "REPEATERS", short: "RPT", ranges: [[234, 304], [327, 344]] },
  { name: "FRS", short: "FRS", ranges: [[305, 326]] },
  { name: "GMRS", short: "GMRS", ranges: [[305, 344]] },
  { name: "MURS", short: "MURS", ranges: [[345, 349]] },
  { name: "FRS GMRS MURS", short: "F/G/M", ranges: [[305, 349]] },
];
const clarkBands = () => CLARK_BANDS.map(b => ({ name: b.name, short: b.short }));
const clarkMask = num => CLARK_BANDS.reduce((m, b, i) => b.ranges.some(([a, z]) => num >= a && num <= z) ? m | 1 << i : m, 0);

/* ---------- tones: the radio stores one code for RX and one for TX ----------
   0 = off, 1-105 = DCS normal, 106-210 = DCS inverted, above 250 = CTCSS in tenths of a Hz. */
const isDcs = v => v >= 1 && v <= 210, isTone = v => v > 250;
function toneCode(hz) { return Math.round(parseFloat(hz) * 10); }
function dcsCode(code, pol) {
  const i = DCS_CODES.indexOf(String(code).padStart(3, "0"));
  if (i < 0) throw new Error(`DCS code ${code} isn't a standard code.`);
  return i + 1 + (pol === "R" ? 105 : 0);
}
const dcsParts = v => { const inv = v > 105; return [DCS_CODES[(inv ? v - 105 : v) - 1], inv ? "R" : "N"]; };
function toneText(v) {
  if (!v) return "OFF";
  if (isTone(v)) return (v / 10).toFixed(1);
  if (isDcs(v)) { const [c, p] = dcsParts(v); return "D" + c + (p === "R" ? "I" : "N"); }
  return "?";
}
function toneLabel(c) {
  const { rxc, txc } = c;
  if (!rxc && !txc) return "-";
  if (rxc === txc) return toneText(txc);
  if (!rxc) return "TX " + toneText(txc);
  if (!txc) return "RX " + toneText(rxc);
  return "TX " + toneText(txc) + ", RX " + toneText(rxc);
}

/* CHIRP-style tone columns <-> the radio's two codes. */
function codesFromCsv(get) {
  const tone = get("Tone"), pol = (get("DtcsPolarity") || "NN").padEnd(2, "N");
  const hz = col => { const v = parseFloat(get(col)); if (!(v >= 60 && v <= 260)) throw new Error(`tone "${get(col)}" must be 60-260 Hz, like 100.0`); return toneCode(get(col)); };
  if (!tone) return [0, 0];
  if (tone === "Tone") return [0, hz("rToneFreq")];
  if (tone === "TSQL") { const v = hz("cToneFreq"); return [v, v]; }
  if (tone === "DTCS") return [dcsCode(get("RxDtcsCode") || get("DtcsCode"), pol[1]), dcsCode(get("DtcsCode"), pol[0])];
  if (tone === "Cross") {
    const [tx, rx] = (get("CrossMode") || "Tone->Tone").split("->");
    const txc = tx === "Tone" ? hz("rToneFreq") : tx === "DTCS" ? dcsCode(get("DtcsCode"), pol[0]) : 0;
    const rxc = rx === "Tone" ? hz("cToneFreq") : rx === "DTCS" ? dcsCode(get("RxDtcsCode"), pol[1]) : 0;
    return [rxc, txc];
  }
  throw new Error(`tone type "${tone}" isn't supported`);
}

function csvToneFields(rxc, txc) {
  const f = { Tone: "", rToneFreq: "88.5", cToneFreq: "88.5", DtcsCode: "023", DtcsPolarity: "NN", RxDtcsCode: "023", CrossMode: "Tone->Tone" };
  const kind = v => !v ? "" : isDcs(v) ? "DTCS" : isTone(v) ? "Tone" : "?";
  const tk = kind(txc), rk = kind(rxc);
  if (tk === "?" || rk === "?") return null;
  let tp = "N", rp = "N";
  if (tk === "DTCS") { const [c, p] = dcsParts(txc); f.DtcsCode = c; tp = p; }
  if (rk === "DTCS") { const [c, p] = dcsParts(rxc); f.RxDtcsCode = c; rp = p; }
  if (tk === "Tone") f.rToneFreq = (txc / 10).toFixed(1);
  if (rk === "Tone") f.cToneFreq = (rxc / 10).toFixed(1);
  f.DtcsPolarity = tp + rp;
  if (!tk && !rk) return f;
  if (tk === "Tone" && !rk) { f.Tone = "Tone"; return f; }
  if (tk === "Tone" && rk === "Tone" && txc === rxc) { f.Tone = "TSQL"; f.cToneFreq = f.rToneFreq; return f; }
  if (tk === "DTCS" && rk === "DTCS" && f.DtcsCode === f.RxDtcsCode) { f.Tone = "DTCS"; return f; }
  f.Tone = "Cross"; f.CrossMode = tk + "->" + rk;
  return f;
}

/* ---------- CSV (raw fields kept so unedited rows save byte for byte) ---------- */
function parseCsv(text) {
  const bom = text.charCodeAt(0) === 0xFEFF ? "﻿" : "";
  const s = bom ? text.slice(1) : text;
  const rows = [];
  let fields = [], start = 0, quoted = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === ",") { fields.push(s.slice(start, i)); start = i + 1; }
    else if (!quoted && ch === "\n") {
      const end = s[i - 1] === "\r" && i - 1 >= start ? i - 1 : i;
      fields.push(s.slice(start, end));
      rows.push({ fields, eol: s.slice(end, i + 1) });
      fields = []; start = i + 1;
    }
  }
  if (start < s.length || fields.length) { fields.push(s.slice(start)); rows.push({ fields, eol: "" }); }
  return { bom, rows };
}
const unquote = raw => raw.length > 1 && raw[0] === '"' && raw[raw.length - 1] === '"' ? raw.slice(1, -1).replace(/""/g, '"') : raw;
const quote = v => /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;

/* A saved file carries bands in two extra columns: Bands lists each channel's band names, and the
   first row's BandList holds every band as NAME=SHORT, in order. Files without them get the
   Clark County bands by channel number. */
function channelsFromCsv(text) {
  const parsed = parseCsv(text);
  if (!parsed.rows.length) throw new Error("That file is empty.");
  const header = parsed.rows[0].fields.map(unquote);
  const col = Object.fromEntries(header.map((h, i) => [h, i]));
  const missing = REQUIRED.filter(h => !(h in col));
  if (missing.length) throw new Error("That doesn't look like a channel list. It's missing these columns: " + missing.join(", ") + ".");
  const chans = [], seen = new Set(), bandNames = [];
  let bandList = null;
  parsed.rows.slice(1).forEach((row, i) => {
    if (row.fields.length === 1 && !row.fields[0].trim()) return;
    const get = h => h in col ? unquote(row.fields[col[h]] ?? "") : "";
    const num = Number(get("Location"));
    if (!Number.isInteger(num) || num < 1 || num > MAX_CHANNELS) throw new Error(`Line ${i + 2}: channel number "${get("Location")}" isn't 1 to ${MAX_CHANNELS}.`);
    if (seen.has(num)) throw new Error(`Channel ${num} appears twice in that file.`);
    seen.add(num);
    let codes;
    try { codes = codesFromCsv(get); } catch (e) { throw new Error(`Line ${i + 2}: ${e.message.replace(/\.$/, "")}.`); }
    if (get("BandList") && !bandList) bandList = get("BandList");
    const names = get("Bands").split("|").map(s => s.trim()).filter(Boolean);
    names.forEach(n => { if (!bandNames.includes(n)) bandNames.push(n); });
    chans.push({
      num, name: get("Name"), freq: get("Frequency"), duplex: get("Duplex"), offset: get("Offset"), rxc: codes[0], txc: codes[1],
      mode: get("Mode"), skip: get("Skip"), powerRaw: powerRawFromText(get("Power")), powerText: get("Power"), note: get("Comment"),
      bandNames: names, extra: null, csvRow: row,
    });
  });
  if (!chans.length) throw new Error("That file has no channels.");
  let bands, fromFile = "Bands" in col;
  if (fromFile) {
    bands = bandList ? bandList.split("|").filter(Boolean).map(s => { const [name, short] = s.split("="); return { name: name.trim(), short: (short || name).trim().slice(0, 5) }; })
      : bandNames.map(n => ({ name: n, short: n.slice(0, 5) }));
    for (const n of bandNames) if (!bands.some(b => b.name === n)) bands.push({ name: n, short: n.slice(0, 5) });
    if (bands.length > MAX_BANDS) throw new Error(`That file has ${bands.length} bands, but the radio holds ${MAX_BANDS}.`);
    for (const c of chans) c.bands = c.bandNames.reduce((m, n) => m | 1 << bands.findIndex(b => b.name === n), 0);
  } else {
    bands = clarkBands();
    for (const c of chans) c.bands = clarkMask(c.num);
  }
  for (const c of chans) { c.fileBands = c.bands; delete c.bandNames; }
  return { parsed, col, chans, bands, fromFile };
}

function powerRawFromText(t) {
  const w = parseFloat(t);
  if (!Number.isFinite(w)) return 2;
  return w > 6 ? 0 : w > 2 ? 2 : 1;
}

/* ---------- 32-byte channel record: same layout CHIRP wrote and the firmware reads ---------- */
const to10Hz = mhz => Math.round(parseFloat(mhz) * 1e5);
function bcdBytes(v10hz) {
  const s = String(v10hz).padStart(8, "0");
  return [s.slice(6, 8), s.slice(4, 6), s.slice(2, 4), s.slice(0, 2)].map(p => parseInt(p, 16));
}
const fromBcd = (b, o) => { let v = 0; for (let i = 3; i >= 0; i--) v = v * 100 + (b[o + i] >> 4) * 10 + (b[o + i] & 15); return v; };
const isAirband = mhz => { const v = to10Hz(mhz); return v >= 10800000 && v <= 13600000; };

function encode(c) {
  const b = new Uint8Array(REC).fill(0xFF);
  const rx = to10Hz(c.freq);
  b.set(bcdBytes(rx), 0);
  if (c.duplex !== "off") {
    const off = to10Hz(c.offset || "0");
    b.set(bcdBytes(c.duplex === "+" ? rx + off : c.duplex === "-" ? rx - off : rx), 4);
  }
  const rxc = c.rxc || 0, txc = c.txc || 0;
  b[8] = rxc & 255; b[9] = rxc >> 8; b[10] = txc & 255; b[11] = txc >> 8;
  const x = c.extra || {};
  b[12] = x.group ?? 0;
  b[13] = x.ptt ?? 0;
  b[14] = c.powerRaw;
  b[15] = ((x.flags ?? 0) & ~0x44) | (c.skip === "S" ? 0 : 0x04) | (c.mode === "NFM" ? 0x40 : 0);
  if (x.decoder) b.set(x.decoder, 16);
  // Bytes 17-18: which bands the channel is in, one bit per band.
  const mask = c.bands || 0;
  b[17] = mask & 255; b[18] = mask >> 8;
  const name = (c.name || "").slice(0, 12);
  for (let i = 0; i < name.length; i++) {
    const code = name.charCodeAt(i);
    if (code < 32 || code > 126) throw new Error(`Channel ${c.num}: the name can only use plain keyboard characters.`);
    b[20 + i] = code;
  }
  return b;
}

const isBlank = (t, n) => { for (let i = 0; i < REC; i++) if (t[n * REC + i] !== 0xFF) return false; return true; };

function decode(t, n) {
  const r = t.subarray(n * REC, (n + 1) * REC);
  const rx = fromBcd(r, 0), rxOnly = r[4] === 0xFF && r[5] === 0xFF && r[6] === 0xFF && r[7] === 0xFF;
  const tx = rxOnly ? rx : fromBcd(r, 4);
  const mhz = v => (v / 1e5).toFixed(6);
  const nameBytes = [];
  for (let i = 20; i < 32 && r[i] !== 0xFF && r[i] !== 0; i++) nameBytes.push(r[i]);
  return {
    num: n + 1, name: String.fromCharCode(...nameBytes), freq: mhz(rx),
    duplex: rxOnly ? "off" : tx === rx ? "" : tx > rx ? "+" : "-", offset: mhz(rxOnly ? 0 : Math.abs(tx - rx)),
    rxc: r[8] | r[9] << 8, txc: r[10] | r[11] << 8,
    mode: rx >= 10800000 && rx <= 13600000 ? "AM" : r[15] & 0x40 ? "NFM" : "FM",
    skip: r[15] & 0x04 ? "" : "S", powerRaw: r[14], powerText: "", note: "",
    bands: r[17] | r[18] << 8,
    extra: { group: r[12], ptt: r[13], flags: r[15], decoder: r.slice(16, 20) }, csvRow: null,
  };
}

/* Band record: name in bytes 0-15, short name in 16-20, BAND_MARK in byte 31. */
function encodeBand(b) {
  const r = new Uint8Array(REC).fill(0xFF);
  for (let i = 0; i < b.name.length && i < 16; i++) r[i] = b.name.charCodeAt(i);
  for (let i = 0; i < b.short.length && i < 5; i++) r[16 + i] = b.short.charCodeAt(i);
  r[31] = BAND_MARK;
  return r;
}
function decodeBands(t) {
  const out = [];
  if (t.length < TABLE_BYTES) return out;
  const text = (r, a, z) => { let s = ""; for (let i = a; i < z && r[i] !== 0xFF && r[i] !== 0; i++) s += String.fromCharCode(r[i]); return s; };
  for (let i = 0; i < MAX_BANDS; i++) {
    const r = t.subarray((BAND_SLOT + i) * REC, (BAND_SLOT + i + 1) * REC);
    if (r[31] !== BAND_MARK) break;
    out.push({ name: text(r, 0, 16), short: text(r, 16, 21) });
  }
  return out;
}

function buildTable(list, bandList) {
  const t = new Uint8Array(TABLE_BYTES).fill(0xFF);
  for (const c of list) t.set(encode(c), (c.num - 1) * REC);
  (bandList || []).forEach((b, i) => t.set(encodeBand(b), (BAND_SLOT + i) * REC));
  return t;
}

/* Turns a radio table into a list. A channel that matches the reference list exactly keeps that
   entry (with its notes and saved-file text); otherwise notes carry over when name and frequency
   match. A radio with no bands on it yet gets the Clark County bands by channel number. */
function channelsFromTable(t, ref) {
  let bandList = decodeBands(t);
  const defaulted = !bandList.length;
  if (defaulted) bandList = clarkBands();
  const refByNum = new Map(ref.map(c => [c.num, c]));
  const out = [];
  for (let n = 0; n < MAX_CHANNELS; n++) {
    if (isBlank(t, n)) continue;
    const old = refByNum.get(n + 1);
    const c = decode(t, n);
    if (defaulted) c.bands = clarkMask(n + 1);
    if (old) {
      let same = false;
      try { same = sameBytes(encode({ ...old, bands: c.bands }), t.subarray(n * REC, (n + 1) * REC)) && (defaulted || old.bands === c.bands); } catch (e) {}
      if (same) { old.bands = c.bands; out.push(old); continue; }
      if (old.name === c.name && to10Hz(old.freq) === to10Hz(c.freq)) c.note = old.note;
    }
    c.edited = true;
    out.push(c);
  }
  return { list: out, bands: bandList, defaulted };
}

function validate(c) {
  const hz = parseFloat(c.freq) * 1e6;
  if (!Number.isFinite(hz) || !((hz >= 16e6 && hz <= 560e6) || (hz >= 740e6 && hz <= 1120e6))) return `Channel ${c.num}: receive frequency must be within 16-560 or 740-1120 MHz.`;
  if (c.duplex === "+" || c.duplex === "-") {
    const off = parseFloat(c.offset);
    if (!Number.isFinite(off) || off <= 0 || off > 100) return `Channel ${c.num}: enter an offset in MHz, like 0.6.`;
  }
  for (const v of [c.rxc || 0, c.txc || 0]) if (v && !isDcs(v) && !isTone(v)) return `Channel ${c.num}: has a tone the radio doesn't recognize. Pick one from the list.`;
  if (!/^[\x20-\x7E]{0,12}$/.test(c.name || "")) return `Channel ${c.num}: names are up to 12 plain keyboard characters.`;
  return null;
}

function txHz(c) {
  if (c.duplex === "off") return null;
  const rx = to10Hz(c.freq), off = to10Hz(c.offset || "0");
  return (c.duplex === "+" ? rx + off : c.duplex === "-" ? rx - off : rx) * 10;
}
const txAllowed = c => { const hz = txHz(c); return hz === null || TX_PLAN.some(([a, b]) => hz >= a && hz <= b); };

function fmtFreq(mhz) { const s = parseFloat(mhz).toFixed(4); return s.endsWith("0") ? s.slice(0, -1) : s; }
const POWER_NAMES = { 0: "High", 1: "Low", 2: "Mid" };
const MODE_NAMES = { FM: "Wide", NFM: "Narrow", AM: "AM" };

/* ---------- radio link: frames match the firmware's programming protocol ---------- */
const HANDSHAKE = new TextEncoder().encode("PROGRAMBF-5RH");
const F_HEADER = 0xA6, CMD_READ = 0x52, CMD_WRITE = 0x57, CMD_END = 0x45, CMD_ERROR = 0xEE;

function crc16(data, init = 0) {
  let crc = init;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc;
}

function makeFrame(cmd, addr, data = new Uint8Array(0)) {
  const body = new Uint8Array(5 + data.length);
  body[0] = cmd; body[1] = addr >> 8; body[2] = addr & 255; body[3] = data.length >> 8; body[4] = data.length & 255;
  body.set(data, 5);
  const crc = crc16(body);
  const f = new Uint8Array(body.length + 3);
  f[0] = F_HEADER; f.set(body, 1); f[f.length - 2] = crc >> 8; f[f.length - 1] = crc & 255;
  return f;
}

class Link {
  constructor(port) { this.port = port; this.buf = []; this.closed = false; this.waiter = null; }

  async open() {
    await this.port.open({ baudRate: 115200 });
    if (this.port.setSignals) await this.port.setSignals({ dataTerminalReady: true, requestToSend: true }).catch(() => {});
    this.writer = this.port.writable.getWriter();
    this.reader = this.port.readable.getReader();
    this.pump = (async () => {
      try {
        while (true) {
          const { value, done } = await this.reader.read();
          if (done) break;
          for (const b of value) this.buf.push(b);
          if (this.waiter) { this.waiter(); this.waiter = null; }
        }
      } catch (e) { /* port closed */ }
      this.closed = true;
      if (this.waiter) { this.waiter(); this.waiter = null; }
    })();
  }

  async close() {
    try { await this.reader.cancel(); } catch (e) {}
    await this.pump;
    try { this.reader.releaseLock(); } catch (e) {}
    try { await this.writer.close(); } catch (e) {}
    try { this.writer.releaseLock(); } catch (e) {}
    try { await this.port.close(); } catch (e) {}
  }

  async take(n, deadline) {
    while (this.buf.length < n) {
      const left = deadline - performance.now();
      if (left <= 0 || this.closed) return null;
      await new Promise(res => {
        const t = setTimeout(res, left);
        this.waiter = () => { clearTimeout(t); res(); };
      });
    }
    return this.buf.splice(0, n);
  }

  async handshake(attempts = 10) {
    for (let i = 0; i < attempts; i++) {
      this.buf.length = 0;
      await this.writer.write(HANDSHAKE);
      const r = await this.take(1, performance.now() + 1000);
      if (r && r[0] === 0x06) return;
    }
    throw new Error("The radio didn't answer. Make sure it's on at its main screen and the cable is pushed fully in.");
  }

  async recvFrame(deadline) {
    while (true) {
      const h = await this.take(1, deadline);
      if (!h) return null;
      if (h[0] === F_HEADER) break;
    }
    const head = await this.take(5, deadline);
    if (!head) return null;
    const n = head[3] << 8 | head[4];
    if (n > 512) throw new Error("Invalid reply length; stopping.");
    const data = n ? await this.take(n, deadline) : [];
    if (!data) return null;
    const tail = await this.take(2, deadline);
    if (!tail) return null;
    if ((tail[0] << 8 | tail[1]) !== crc16([...head, ...data])) return null;
    return { cmd: head[0], addr: head[1] << 8 | head[2], data: Uint8Array.from(data) };
  }

  async send(cmd, addr, data, timeoutMs = 2000) {
    const frame = makeFrame(cmd, addr, data);
    for (let i = 0; i < 5; i++) {
      this.buf.length = 0;
      await this.writer.write(frame);
      const r = await this.recvFrame(performance.now() + timeoutMs);
      if (!r) continue;
      if (r.cmd === CMD_ERROR) { const e = new Error(`The radio refused a command (error ${r.data[0]}).`); e.refused = true; throw e; }
      if (r.cmd !== cmd || r.addr !== addr) continue;
      return r;
    }
    throw new Error("Lost contact with the radio. Check the cable and try again.");
  }

  async readChannels(onProgress) {
    const t = new Uint8Array(TABLE_BYTES);
    for (let n = 0; n < RECORDS; n++) {
      let r;
      try { r = await this.send(CMD_READ, n * REC); }
      catch (e) {
        if (e.refused && n === BAND_SLOT) throw new Error("This radio's firmware is too old for bands. Flash UV-5RM_Custom_Firmware.BF from this repo first (see the README), then try again.");
        throw e;
      }
      if (r.data.length !== REC) throw new Error("The radio sent an unexpected reply.");
      t.set(r.data, n * REC);
      if (onProgress && n % 8 === 0) onProgress(n / RECORDS);
    }
    return t;
  }

  async readSector(s) {
    const count = Math.min(SECTOR_CH, RECORDS - s * SECTOR_CH);
    const t = new Uint8Array(count * REC);
    for (let i = 0; i < count; i++) {
      const r = await this.send(CMD_READ, (s * SECTOR_CH + i) * REC);
      t.set(r.data, i * REC);
    }
    return t;
  }

  async end() {
    try { await this.send(CMD_END, 0); } catch (e) { /* radio may reset before replying */ }
  }
}

/* The first write to a sector erases all 128 records in it, so a touched sector is always
   rewritten whole, in one session, from a fresh read. */
const SECTORS = Math.ceil(RECORDS / SECTOR_CH);
function touchedSectors(current, target) {
  const out = [];
  for (let s = 0; s < SECTORS; s++) {
    const a = s * SECTOR_CH * REC, b = Math.min(a + SECTOR_CH * REC, TABLE_BYTES);
    for (let i = a; i < b; i++) if (current[i] !== target[i]) { out.push(s); break; }
  }
  return out;
}

function sameBytes(a, b) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }

async function writeSectors(link, target, sectors, onProgress) {
  let done = 0;
  const total = sectors.length * SECTOR_CH * 2;
  for (const s of sectors) {
    for (let i = 0; i < SECTOR_CH; i++) {
      const n = s * SECTOR_CH + i;
      if (n >= RECORDS) break;
      await link.send(CMD_WRITE, n * REC, target.subarray(n * REC, (n + 1) * REC));
      done++;
      if (onProgress && i % 4 === 0) onProgress(done / total);
    }
  }
  const bad = [];
  for (const s of sectors) {
    const back = await link.readSector(s);
    const want = target.subarray(s * SECTOR_CH * REC, s * SECTOR_CH * REC + back.length);
    if (!sameBytes(back, want)) bad.push(s);
    done += SECTOR_CH;
    if (onProgress) onProgress(done / total);
  }
  return bad;
}

/* ---------- app state ---------- */
const $ = id => document.getElementById(id);
let chans = [], bands = [], csvBase = null, sourceName = "", dirty = false, radioTable = null, busy = false, port = null, editing = null, loaded = false;
const serialOk = "serial" in navigator;
const listHistory = new WorkspaceHistory();
function currentWorkspace() {
  return loaded ? {chans,bands,csvBase,sourceName,dirty,radioTable,search:$("search").value,open:[...openSecs]} : null;
}
function updateListNavigation() {
  $("previousList").disabled=busy || !listHistory.previous.length;
  $("nextList").disabled=busy || !listHistory.next.length;
  $("previousList").title=listHistory.previous.at(-1)?.sourceName || "No previous list";
  $("nextList").title=listHistory.next.at(-1)?.sourceName || "No next list";
}
function restoreWorkspace(state) {
  if(!state)return;
  ({chans,bands,csvBase,sourceName,dirty,radioTable}=state);loaded=true;
  $("search").value=state.search;openSecs.clear();state.open.forEach(key=>openSecs.add(key));
  $("start").classList.add("hidden");$("work").classList.remove("hidden");$("changeList").classList.remove("hidden");
  setDirty(dirty);setBusy(false);render();
  setNotice(`Returned to ${sourceName}. Your edits have been preserved. Nothing was written to the radio.`,"ok");
}

function setNotice(msg, kind, undo) {
  const n = $("notice"); n.textContent = msg; n.className = kind || "";
  if (undo) { const b = document.createElement("button"); b.id = "undoBtn"; b.textContent = "Undo"; b.addEventListener("click", undo); n.append(b); }
  placeLogo();
}
function setDirty(v) { dirty = v; $("source").textContent = sourceName ? "Editing: " + sourceName + (dirty ? " (not saved or written yet)" : "") : ""; }
function setBusy(v) {
  if (v && window.UVApp.isBusyOtherThan("channels")) throw new Error("Another radio operation is active.");
  busy = v;
  updateListNavigation();
  window.UVApp?.setBusy(v, "channels");
  for (const id of ["uploadBtn", "saveCsv", "addCh", "newBand", "changeList", "startRadio", "startBuiltin", "startUk", "quickBtn", "startQuick", "qRead", "qWrite", "qDefaults", "qClose"]) $(id).disabled = v || (!loaded && (id === "uploadBtn" || id === "saveCsv"));
  if (!serialOk) $("uploadBtn").disabled = $("startRadio").disabled = $("qRead").disabled = $("qWrite").disabled = true;
  document.querySelectorAll("#channels-panel input,#channels-panel select,#sections button,#sections input,#qList input,#qExport,#qImport").forEach(el => { el.disabled = v; });
  $("prog").classList.toggle("hidden", !v); if (!v) $("prog").value = 0;
}
const progress = f => { $("prog").value = Math.round(f * 100); };

function showList(list, bandList, base, label, opts = {}) {
  if(loaded)listHistory.visit(currentWorkspace());
  chans = list; bands = bandList; csvBase = base; sourceName = label; radioTable = opts.radio || null; loaded = true;
  $("start").classList.add("hidden"); $("work").classList.remove("hidden"); $("changeList").classList.remove("hidden");
  $("search").value = "";
  setDirty(!!opts.dirty);
  setBusy(busy);
  render();
  placeLogo();
}

function showStart() {
  if(loaded)listHistory.visit(currentWorkspace());
  loaded = false; chans = []; bands = []; csvBase = null; sourceName = ""; radioTable = null;
  $("start").classList.remove("hidden"); $("work").classList.add("hidden"); $("changeList").classList.add("hidden");
  $("tally").textContent = "";
  setDirty(false); setBusy(busy);
  placeLogo();
}

function placeLogo() {}

function channelDiff(c) {
  if (!radioTable) return null;
  try {
    const a = encode(c), n = c.num - 1;
    if (isBlank(radioTable, n)) return "new";
    for (let i = 0; i < REC; i++) if (a[i] !== radioTable[n * REC + i]) return "changed";
  } catch (e) { return "changed"; }
  return null;
}

function matches(c) {
  const q = $("search").value.trim().toLowerCase();
  if (!q) return true;
  return (c.num + " " + c.name + " " + fmtFreq(c.freq) + " " + (c.note || "")).toLowerCase().includes(q);
}

/* Edits go through here so the row's original CSV text is only replaced when it really changes. */
function setField(c, patch) { Object.assign(c, patch); c.edited = true; }

function setScan(list, on) {
  for (const c of list) if ((c.skip !== "S") !== on) setField(c, { skip: on ? "" : "S" });
  setDirty(true); render();
}

function snapshot() {
  const s = { chans: chans.slice(), bands: bands.map(b => ({ ...b })), masks: chans.map(c => [c, c.bands, c.edited]) };
  return () => { chans = s.chans; bands = s.bands; for (const [c, m, e] of s.masks) { c.bands = m; c.edited = e; } setDirty(true); render(); setNotice("Undone.", "ok"); };
}

/* ---------- rendering ---------- */
const openSecs = new Set();
function render() {
  const host = $("sections");
  host.textContent = "";
  const searching = !!$("search").value.trim();
  let any = false;
  const sections = bands.map((b, i) => ({ key: "b" + i + b.name, band: b, index: i, list: chans.filter(c => c.bands >> i & 1) }));
  const loose = chans.filter(c => !(c.bands & (1 << bands.length) - 1));
  if (loose.length) sections.push({ key: "none", band: null, index: -1, list: loose });
  for (const sec of sections) {
    sec.list.sort((a, b) => a.num - b.num);
    const shown = sec.list.filter(matches);
    if (!shown.length && (searching || sec.list.length)) continue;
    any = true;
    const d = document.createElement("details");
    d.className = "sec" + (sec.band ? "" : " nob");
    d.open = openSecs.has(sec.key) || searching || !sec.list.length;
    d.addEventListener("toggle", () => { if (!searching) d.open ? openSecs.add(sec.key) : openSecs.delete(sec.key); });
    const sum = document.createElement("summary");
    const box = document.createElement("input");
    box.type = "checkbox";
    const on = shown.filter(c => c.skip !== "S").length;
    box.checked = shown.length > 0 && on === shown.length;
    box.indeterminate = on > 0 && on < shown.length;
    box.disabled = !shown.length;
    box.setAttribute("aria-label", "Scan every channel in " + (sec.band ? sec.band.name : "Not in a band"));
    box.addEventListener("click", e => e.stopPropagation());
    box.addEventListener("change", () => setScan(shown, box.checked));
    const title = document.createElement("span"); title.className = "ttl";
    title.textContent = sec.band ? sec.band.name : "Not in a band";
    const short = document.createElement("span"); short.className = "short";
    short.textContent = sec.band ? "Main screen: " + sec.band.short : "Scans only under ALL";
    const count = document.createElement("span"); count.className = "count";
    const scanning = sec.list.filter(c => c.skip !== "S").length;
    const changed = sec.list.filter(c => channelDiff(c)).length;
    count.textContent = `${sec.list.length} channels, ${scanning} scanned` + (changed ? `, ${changed} not written yet` : "");
    sum.append(box, title, short, count);
    if (sec.band) {
      const acts = document.createElement("span"); acts.className = "acts";
      for (const [label, fn] of [["Add channel", () => openEditor(null, sec.index)], ["Edit", () => openBandDialog(sec.index)], ["Delete", () => deleteBand(sec.index)]]) {
        const b = document.createElement("button");
        b.className = "mini"; b.textContent = label; b.disabled = busy;
        b.setAttribute("aria-label", `${label} ${label === "Add channel" ? "to " : ""}${sec.band.name}`);
        b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); fn(); });
        acts.append(b);
      }
      sum.append(acts);
    }
    d.append(sum);
    if (!sec.list.length) {
      const p = document.createElement("div"); p.className = "emptygrp";
      p.textContent = "No channels yet. Click Add channel on this bar, or click any channel and tick this band.";
      d.append(p); host.append(d);
      continue;
    }
    const wrap = document.createElement("div"); wrap.className = "tablewrap";
    const table = document.createElement("table");
    table.innerHTML = "<thead><tr><th>Scan</th><th>CH</th><th>Name</th><th>RX MHz</th><th>TX MHz</th><th>Tone</th><th>Width</th><th>Power</th><th></th><th>Notes</th><th></th></tr></thead>";
    const tb = document.createElement("tbody");
    for (const c of shown) {
      const tr = document.createElement("tr");
      const hz = txHz(c);
      const cells = [["", ""], ["num", String(c.num).padStart(3, "0")], ["nm", c.name], ["num", fmtFreq(c.freq)],
        ["num", hz === null ? "RX only" : fmtFreq(hz / 1e6)], ["", toneLabel(c)], ["", MODE_NAMES[c.mode] || c.mode], ["", POWER_NAMES[c.powerRaw] ?? "?"], ["tags", ""], ["", c.note || ""], ["del", ""]];
      cells.forEach(([cls, text]) => { const td = document.createElement("td"); if (cls) td.className = cls; td.textContent = text; tr.append(td); });
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = c.skip !== "S";
      cb.setAttribute("aria-label", "Scan channel " + c.num);
      cb.addEventListener("click", e => e.stopPropagation());
      cb.addEventListener("change", () => setScan([c], cb.checked));
      tr.children[0].append(cb);
      tr.children[0].addEventListener("click", e => { if (e.target !== cb) { e.stopPropagation(); cb.click(); } });
      const flag = channelDiff(c);
      if (flag) { const t = document.createElement("span"); t.className = "tag"; t.textContent = flag === "new" ? "not on radio" : "not written"; tr.children[8].append(t); }
      if (!txAllowed(c)) { const t = document.createElement("span"); t.className = "tag warn"; t.textContent = "no TX"; t.title = "Outside the firmware tuning ranges. This label is not a transmission authorization."; tr.children[8].append(" ", t); }
      const x = document.createElement("button");
      x.className = "x"; x.textContent = "✕"; x.title = "Delete this channel"; x.disabled = busy;
      x.setAttribute("aria-label", `Delete channel ${c.num} ${c.name}`);
      x.addEventListener("click", e => { e.stopPropagation(); deleteChannel(c); });
      tr.children[10].append(x);
      tr.addEventListener("click", () => openEditor(c));
      tb.append(tr);
    }
    table.append(tb); wrap.append(table); d.append(wrap); host.append(d);
  }
  $("noMatch").classList.toggle("hidden", any || !searching);
  const scanning = chans.filter(c => c.skip !== "S").length;
  $("tally").textContent = `${chans.length} channels, ${scanning} scanned, ${bands.length} band${bands.length === 1 ? "" : "s"}`;
}

/* ---------- bands ---------- */
let bandEditing = -1;
function openBandDialog(i) {
  if (i < 0 && bands.length >= MAX_BANDS) { setNotice(`The radio holds ${MAX_BANDS} bands. Delete one to make room.`, "err"); return; }
  bandEditing = i;
  const b = i >= 0 ? bands[i] : { name: "", short: "" };
  $("bandTitle").textContent = i >= 0 ? `Edit band ${b.name}` : "New band";
  $("bName").value = b.name; $("bShort").value = b.short; $("bandErr").textContent = "";
  $("bandDlg").showModal();
}
function saveBand() {
  const name = $("bName").value.trim().toUpperCase(), short = ($("bShort").value.trim() || name.slice(0, 5)).toUpperCase();
  const err = !name ? "Give the band a name." : !/^[\x20-\x7E]+$/.test(name + short) ? "Use plain keyboard characters only."
    : bands.some((b, i) => b.name === name && i !== bandEditing) ? `There's already a band called ${name}.` : "";
  if (err) { $("bandErr").textContent = err; return; }
  const undo = snapshot();
  if (bandEditing >= 0) {
    bands[bandEditing] = { name, short };
    setNotice(`Saved band ${name}.`, "ok", undo);
  } else {
    bands.push({ name, short });
    openSecs.add("b" + (bands.length - 1) + name);
    setNotice(`Made band ${name}. Use Add channel on its bar to add channels to it.`, "ok", undo);
  }
  $("bandDlg").close();
  setDirty(true); render();
  const el = [...document.querySelectorAll("details.sec")].find(d => d.querySelector(".ttl").textContent === name);
  if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
}

let bandDeleting = -1;
function deleteBand(i) {
  const n = chans.filter(c => c.bands >> i & 1).length;
  bandDeleting = i;
  if (!n) { finishDeleteBand(true); return; }
  $("bandDelTitle").textContent = `Delete band ${bands[i].name}?`;
  $("bandDelText").textContent = `It has ${n} channel${n === 1 ? "" : "s"}. Keep them on the radio (they stay in any other bands, or only scan under ALL), or delete them too.`;
  $("bandDelAll").textContent = `Delete band and its ${n} channel${n === 1 ? "" : "s"}`;
  $("bandDelDlg").showModal();
}
function finishDeleteBand(keep) {
  const i = bandDeleting, name = bands[i].name, undo = snapshot();
  if ($("bandDelDlg").open) $("bandDelDlg").close();
  const inBand = chans.filter(c => c.bands >> i & 1);
  if (!keep) chans = chans.filter(c => !(c.bands >> i & 1));
  // Later bands move down one place, so every channel's band bits shift to match.
  const low = (1 << i) - 1;
  for (const c of chans) {
    const m = (c.bands & low) | ((c.bands >> (i + 1)) << i);
    if (m !== c.bands) setField(c, { bands: m });
  }
  bands.splice(i, 1);
  setDirty(true); render();
  setNotice(!inBand.length ? `Deleted band ${name}.` : keep ? `Deleted band ${name}. Its ${inBand.length} channels are still on the radio.` : `Deleted band ${name} and its ${inBand.length} channels. They're removed from the radio when you click Write to radio.`, "", undo);
}

function deleteChannel(c) {
  const undo = snapshot();
  chans = chans.filter(x => x !== c);
  setDirty(true); render();
  setNotice(`Deleted channel ${c.num} ${c.name}. It's removed from the radio when you click Write to radio.`, "", undo);
}

/* ---------- saving ---------- */
function loadCsvText(text, label) {
  const r = channelsFromCsv(text);
  showList(r.chans, r.bands, r, label);
  return r;
}

function exportCsv() {
  const header = csvBase ? csvBase.parsed.rows[0].fields.map(unquote) : CSV_HEADER;
  const eol = csvBase ? (csvBase.parsed.rows[0].eol || "\r\n") : "\r\n";
  let headLine = csvBase ? csvBase.parsed.rows[0].fields.join(",") + csvBase.parsed.rows[0].eol : header.join(",") + eol;
  const crossCol = header.includes("CrossMode");
  const extra = ["Bands", "BandList"].filter(h => !header.includes(h));
  const outHeader = [...header, ...extra];
  if (extra.length) headLine = headLine.replace(/\r?\n?$/, m => "," + extra.join(",") + (m || eol));
  const bandsIdx = outHeader.indexOf("Bands"), listIdx = outHeader.indexOf("BandList");
  const bandList = bands.map(b => b.name + "=" + b.short).join("|");
  const namesOf = c => bands.filter((b, i) => c.bands >> i & 1).map(b => b.name).join("|");
  let lost = 0;
  const sorted = chans.slice().sort((a, b) => a.num - b.num);
  const lines = sorted.map((c, row) => {
    let f;
    if (c.csvRow && !c.edited) {
      f = c.csvRow.fields.slice();
      while (f.length < outHeader.length) f.push("");
    } else {
      let tones = csvToneFields(c.rxc, c.txc);
      if (!tones || (tones.Tone === "Cross" && !crossCol)) { lost++; tones = csvToneFields(0, 0); }
      const val = {
        Location: String(c.num), Name: c.name, Frequency: parseFloat(c.freq).toFixed(6), Duplex: c.duplex, Offset: parseFloat(c.offset || 0).toFixed(6),
        ...tones, Mode: c.mode, TStep: "5.00", Skip: c.skip,
        Power: c.powerText && powerRawFromText(c.powerText) === c.powerRaw ? c.powerText : { 0: "8.0W", 1: "1.0W", 2: "5.0W" }[c.powerRaw], Comment: c.note || "",
      };
      f = outHeader.map(h => quote(val[h] ?? ""));
    }
    f[bandsIdx] = quote(namesOf(c));
    f[listIdx] = row === 0 ? quote(bandList) : "";
    return f.join(",") + (c.csvRow && !c.edited ? (c.csvRow.eol || eol) : eol);
  });
  exportCsv.lost = lost;
  return (csvBase ? csvBase.parsed.bom : "") + headLine + lines.join("");
}

function saveFile(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-");

/* ---------- channel editor ---------- */
function fillToneSelect(sel, value) {
  sel.textContent = "";
  const add = (parent, v, text) => { const o = document.createElement("option"); o.value = String(v); o.textContent = text; parent.append(o); };
  add(sel, 0, "OFF");
  const groups = [["CTCSS (Hz)", CTCSS_CODES], ["DCS normal", DCS_CODES.map((_, i) => i + 1)], ["DCS inverted", DCS_CODES.map((_, i) => i + 106)]];
  for (const [label, codes] of groups) {
    const g = document.createElement("optgroup"); g.label = label;
    for (const v of codes) add(g, v, toneText(v));
    sel.append(g);
  }
  if (value && !sel.querySelector(`option[value="${value}"]`)) add(sel, value, toneText(value) + " (not in the radio's list)");
  sel.value = String(value || 0);
}

function fillBandBoxes(mask) {
  const host = $("fBands");
  host.textContent = "";
  if (!bands.length) { host.innerHTML = '<span class="muted">No bands yet. Make one with New band.</span>'; return; }
  bands.forEach((b, i) => {
    const l = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.value = String(i); cb.checked = !!(mask >> i & 1);
    l.append(cb, b.name);
    host.append(l);
  });
}
const editorMask = () => [...$("fBands").querySelectorAll("input")].reduce((m, cb) => cb.checked ? m | 1 << Number(cb.value) : m, 0);

function syncEditor() {
  const rep = $("fDuplex").value === "+" || $("fDuplex").value === "-";
  $("offsetRow").classList.toggle("hidden", !rep);
  const air = isAirband($("fFreq").value);
  $("fMode").disabled = air;
  $("fMode").title = air ? "Airband channels always use AM" : "";
  $("fTx").disabled = $("fDuplex").value === "off";
}

function openEditor(c, bandIndex) {
  editing = c;
  const inBand = bandIndex >= 0 ? bands[bandIndex] : null;
  $("editTitle").textContent = c ? `Channel ${c.num}` : inBand ? `Add channel to ${inBand.name}` : "Add channel";
  const v = c || { num: nextFree(), name: "", freq: "146.520000", duplex: "", offset: "0", rxc: 0, txc: 0, mode: "FM", powerRaw: 2, skip: "", note: "", bands: inBand ? 1 << bandIndex : 0 };
  $("fNum").value = v.num; $("fName").value = v.name; $("fFreq").value = parseFloat(v.freq).toString();
  $("fDuplex").value = v.duplex; $("fOffset").value = parseFloat(v.offset || 0).toString();
  fillToneSelect($("fTx"), v.txc); fillToneSelect($("fRx"), v.rxc);
  $("fMode").value = v.mode === "NFM" ? "NFM" : "FM";
  $("fPower").value = String(v.powerRaw); $("fScan").checked = v.skip !== "S"; $("fNote").value = v.note || "";
  fillBandBoxes(v.bands || 0);
  $("delBtn").classList.toggle("hidden", !c);
  $("formErr").textContent = "";
  syncEditor();
  $("editDlg").showModal();
}

function nextFree() {
  const used = new Set(chans.map(c => c.num));
  for (let n = 1; n <= MAX_CHANNELS; n++) if (!used.has(n)) return n;
  return null;
}

function applyEditor() {
  const num = Number($("fNum").value);
  if (!Number.isInteger(num) || num < 1 || num > MAX_CHANNELS) { $("formErr").textContent = `Channel number must be 1 to ${MAX_CHANNELS}.`; return; }
  if (chans.some(c => c.num === num && c !== editing)) { $("formErr").textContent = `Channel ${num} is already in use. Pick a free number.`; return; }
  const freq = $("fFreq").value.trim(), duplex = $("fDuplex").value;
  const patch = {
    num, name: $("fName").value, freq, duplex, offset: duplex === "+" || duplex === "-" ? ($("fOffset").value.trim() || "0") : "0",
    rxc: Number($("fRx").value), txc: duplex === "off" ? 0 : Number($("fTx").value),
    mode: isAirband(freq) ? "AM" : $("fMode").value, powerRaw: Number($("fPower").value), skip: $("fScan").checked ? "" : "S", note: $("fNote").value,
    bands: editorMask(),
  };
  const trial = { ...(editing || { extra: null, csvRow: null, powerText: "" }), ...patch };
  const err = validate(trial);
  if (err) { $("formErr").textContent = err.replace(/^Channel \d+: /, "").replace(/^./, s => s.toUpperCase()); return; }
  if (editing) {
    const same = Object.keys(patch).every(k => editing[k] === patch[k] || (k === "freq" || k === "offset") && to10Hz(editing[k] || 0) === to10Hz(patch[k]));
    if (!same) { setField(editing, patch); setDirty(true); }
  } else { trial.edited = true; chans.push(trial); setDirty(true); }
  $("editDlg").close();
  render();
  if (!editing) {
    const where = bands.filter((b, i) => patch.bands >> i & 1).map(b => b.name);
    setNotice(`Added channel ${num} ${patch.name}` + (where.length ? ` to ${where.join(", ")}.` : ". It isn't in a band, so it only scans under ALL."), "ok");
  }
}

/* ---------- radio actions ---------- */
async function getPort() {
  if (!port) port = await navigator.serial.requestPort();
  return port;
}

async function withLink(fn) {
  window.UVApp.assertRadioAccess("channels");
  let link;
  try {
    link = new Link(await getPort());
    await link.open();
    await link.handshake();
    return await fn(link);
  } finally {
    if (link) await link.close();
  }
}

function describeError(e) {
  if (e && e.name === "NotFoundError") return "No port was picked. Choose the port for your programming cable.";
  if (e && (e.name === "InvalidStateError" || e.name === "NetworkError")) return "The cable's port is busy or unplugged. Close other radio programs and try again.";
  return e && e.message ? e.message : String(e);
}

function diffSummary(current, target) {
  const lines = [];
  let changed = 0, added = 0, removed = 0;
  for (let n = 0; n < MAX_CHANNELS; n++) {
    const a = current.subarray(n * REC, (n + 1) * REC), b = target.subarray(n * REC, (n + 1) * REC);
    if (sameBytes(a, b)) continue;
    const was = isBlank(current, n), gone = isBlank(target, n);
    if (was) added++; else if (gone) removed++; else changed++;
    const before = was ? null : decode(current, n), after = gone ? null : decode(target, n);
    const label = (after || before).name || "(no name)";
    lines.push(`CH ${String(n + 1).padStart(3, "0")} ${label}: ` + (was ? "added" : gone ? "removed from radio" : "changed"));
  }
  const bandBytes = t => t.subarray(BAND_SLOT * REC, RECORDS * REC);
  const bandsChanged = !sameBytes(bandBytes(current), bandBytes(target));
  if (bandsChanged) lines.unshift("Bands: " + (bands.map(b => b.name).join(", ") || "none"));
  return { lines, changed, added, removed, bandsChanged };
}

function checkAll() {
  for (const c of chans) {
    const err = validate(c);
    if (err) throw new Error(err);
  }
  return buildTable(chans, bands);
}

async function readRadioTable() {
  return withLink(async link => {
    const t = await link.readChannels(progress);
    await link.end();
    return t;
  });
}

async function readFromRadio() {
  setBusy(true);
  setNotice("Reading the radio. This takes about 20 seconds...");
  try {
    const table = await readRadioTable();
    const base = channelsFromCsv(BUILTIN_CSV);
    const r = channelsFromTable(table, base.chans);
    showList(r.list, r.bands, base, "your radio", { radio: table, dirty: r.defaulted });
    setNotice(r.defaulted
      ? `Read ${r.list.length} channels. The radio has no bands yet, so these are the Clark County bands by channel number. Change them as you like, then click Write to radio.`
      : `Read ${r.list.length} channels and ${r.bands.length} bands. Edit them below, then click Write to radio.`, "ok");
    return table;
  } catch (e) {
    setNotice(describeError(e), "err");
    return null;
  } finally { setBusy(false); }
}

let pendingTarget = null, pendingCurrent = null;
async function startUpload() {
  let target;
  try { target = checkAll(); } catch (e) { setNotice(e.message, "err"); return; }
  setBusy(true);
  setNotice("Reading the radio to see what would change...");
  try {
    const current = await readRadioTable();
    radioTable = current;
    render();
    const d = diffSummary(current, target);
    if (!d.lines.length) { setNotice("Nothing to write. The radio already matches this list.", "ok"); setDirty(false); return; }
    pendingTarget = target; pendingCurrent = current;
    const parts = [];
    if (d.changed) parts.push(`${d.changed} changed`);
    if (d.added) parts.push(`${d.added} added`);
    if (d.removed) parts.push(`${d.removed} removed`);
    if (d.bandsChanged) parts.push("bands updated");
    $("confirmText").textContent = parts.join(", ") + ". The radio will match this list exactly.";
    const list = $("diffList"); list.textContent = "";
    for (const l of d.lines.slice(0, 200)) { const li = document.createElement("li"); li.textContent = l; list.append(li); }
    if (d.lines.length > 200) { const li = document.createElement("li"); li.textContent = `...and ${d.lines.length - 200} more`; list.append(li); }
    setNotice("Check the changes and confirm.");
    $("confirmDlg").showModal();
  } catch (e) {
    setNotice(describeError(e), "err");
  } finally { setBusy(false); }
}

async function finishUpload() {
  const target = pendingTarget, preview = pendingCurrent;
  pendingTarget = pendingCurrent = null;
  setBusy(true);
  setNotice("Writing. Don't unplug the radio...");
  let wrote = false;
  try {
    const result = await withLink(async link => {
      const current = await link.readChannels(f => progress(f * 0.3));
      if (!sameBytes(current, preview)) throw new Error("The radio's channels changed since the check, so nothing was written. Try again.");
      saveFile(`radio-backup-${stamp()}.bin`, current, "application/octet-stream");
      const sectors = touchedSectors(current, target);
      wrote = true;
      const bad = await writeSectors(link, target, sectors, f => progress(0.3 + f * 0.7));
      await link.end();
      return { sectors, bad, current };
    });
    if (result.bad.length) {
      setNotice("Some channels didn't match when read back. Write again, and if it repeats, open the backup file and write that. It was saved before writing.", "err");
      return;
    }
    radioTable = target;
    setDirty(false);
    setNotice("Done and checked. The radio is restarting.", "ok");
    render();
  } catch (e) {
    const msg = describeError(e);
    setNotice(wrote ? msg + " Writing was interrupted, so some channels may be blank until you write again. Your backup was saved first." : msg, "err");
  } finally { setBusy(false); }
}

async function openFile(file) {
  try {
    if (/\.bin$/i.test(file.name)) {
      const raw = new Uint8Array(await file.arrayBuffer());
      if (raw.length !== TABLE_BYTES && raw.length !== OLD_TABLE_BYTES) throw new Error(`That backup is ${raw.length} bytes, not the ${TABLE_BYTES} a channel backup should be.`);
      const data = new Uint8Array(TABLE_BYTES).fill(0xFF);
      data.set(raw);
      const base = channelsFromCsv(BUILTIN_CSV);
      const r = channelsFromTable(data, base.chans);
      showList(r.list, r.bands, base, file.name, { dirty: true });
    } else {
      loadCsvText(await file.text(), file.name);
    }
    setNotice(`Opened ${file.name}. Click Write to radio when you're ready.`, "ok");
  } catch (err) {
    setNotice(err.message + (loaded ? " Your current list is unchanged." : ""), "err");
  }
}

const okToLeave = () => !dirty || confirm("You have changes that aren't saved to a file or written to the radio. Discard them?");

/* ---------- quick messages for TEXT ----------
   Ten 64-byte records at the start of the app data area (0x194000), which the TEXT app reads.
   A record is "Q", a length and the text; one without the "Q" reads as the app's built-in message.
   Written with the programming port's satellite-table command, whose first chunk erases the area,
   and read back with its raw flash read, so no firmware change was needed. */
const QUICK_DEFAULTS = ["COPY THAT", "YES", "NO", "ARE YOU OK?", "ALL OK HERE", "ON MY WAY", "ARRIVED SAFE", "WHERE ARE YOU?", "STAY PUT, I'M COMING TO YOU", "EMERGENCY! NEED HELP NOW"];
const CMD_FLASH_READ = 0x44, CMD_QUICK_WRITE = 0x53;
const QUICK_ADDR = 0x194000, QUICK_REC = 64, QUICK_COUNT = 10, QUICK_LEN = 50, QUICK_MAGIC = 0x51, QUICK_CHUNK = 512;
let quickOnRadio = null;

const quickClean = s => s.toUpperCase().replace(/[^\x20-\x7E]/g, "").slice(0, QUICK_LEN);

function quickBytes(list) {
  const t = new Uint8Array(2 * QUICK_CHUNK).fill(0xFF);
  list.forEach((m, i) => {
    const at = i * QUICK_REC;
    t[at] = QUICK_MAGIC; t[at + 1] = m.length;
    for (let j = 0; j < m.length; j++) t[at + 2 + j] = m.charCodeAt(j);
  });
  return t;
}

/* Reads the way the app does: a bad record is the built-in message, and characters the screen
   can't show are question marks. */
function quickFromBytes(t) {
  let builtIn = 0;
  const list = [];
  for (let i = 0; i < QUICK_COUNT; i++) {
    const at = i * QUICK_REC;
    if (t[at] === QUICK_MAGIC && t[at + 1] <= QUICK_LEN) {
      list.push(String.fromCharCode(...t.subarray(at + 2, at + 2 + t[at + 1]).map(c => c >= 0x20 && c < 0x7F ? c : 0x3F)));
    } else { list.push(QUICK_DEFAULTS[i]); builtIn++; }
  }
  return { list, builtIn };
}

async function readQuickRecords(link) {
  const t = new Uint8Array(QUICK_COUNT * QUICK_REC);
  for (let i = 0; i < QUICK_COUNT; i++) {
    let r;
    try { r = await link.send(CMD_FLASH_READ, (QUICK_ADDR + i * QUICK_REC) / 64); }
    catch (e) { if (e.refused) throw new Error("This radio's firmware can't read quick messages. Flash UV-5RM_Custom_Firmware.BF from this repo first."); throw e; }
    if (r.data.length !== QUICK_REC) throw new Error("The radio sent an unexpected reply.");
    t.set(r.data, i * QUICK_REC);
  }
  return t;
}

const quickInputs = () => [...$("qList").querySelectorAll("input")];
const quickValues = () => quickInputs().map(i => quickClean(i.value));

function quickMark() {
  window.UVApp?.markMessagesDirty();
  quickInputs().forEach((inp, i) => {
    const v = quickClean(inp.value);
    inp.closest("li").querySelector(".qcount").textContent = `${v.length}/${QUICK_LEN}`;
    inp.closest("li").classList.toggle("changed", !!quickOnRadio && quickOnRadio[i] !== v);
  });
}

function fillQuick(list) {
  quickInputs().forEach((inp, i) => { inp.value = list[i]; });
  quickMark();
}

function buildQuickList() {
  const ol = $("qList");
  ol.textContent = "";
  for (let i = 0; i < QUICK_COUNT; i++) {
    const li = document.createElement("li");
    li.value = i === 9 ? 0 : i + 1;   // the keypad number that picks it on the radio
    const row = document.createElement("div"); row.className = "qrow";
    const inp = document.createElement("input");
    inp.type = "text"; inp.maxLength = QUICK_LEN; inp.placeholder = "(empty)"; inp.spellcheck = false;
    inp.setAttribute("aria-label", `Quick message ${i === 9 ? 0 : i + 1}`);
    inp.addEventListener("input", () => {
      const clean = quickClean(inp.value);
      if (clean !== inp.value.toUpperCase()) inp.value = clean;
      $("quickErr").textContent = "";
      quickMark();
    });
    const count = document.createElement("span"); count.className = "qcount";
    row.append(inp, count); li.append(row); ol.append(li);
  }
}

function openQuick() {
  window.UVApp.showTab("messages");
  if (!quickInputs().length) {
    buildQuickList(); fillQuick(QUICK_DEFAULTS);
    $("quickInfo").textContent = "Built-in messages. Read your radio to see its saved messages.";
  }
}

async function readQuick() {
  setBusy(true);
  $("quickErr").textContent = "";
  $("quickInfo").textContent = "Reading the radio...";
  try {
    const t = await withLink(async link => { const t = await readQuickRecords(link); await link.end(); return t; });
    const r = quickFromBytes(t);
    quickOnRadio = r.list;
    fillQuick(r.list);
    window.UVApp.markMessagesSaved();
    $("quickInfo").textContent = r.builtIn === QUICK_COUNT
      ? "This radio has the built-in messages. Change any of them, then click Write to radio."
      : `Read from your radio${r.builtIn ? `, ${r.builtIn} still built-in` : ""}. Change any of them, then click Write to radio.`;
  } catch (e) {
    $("quickInfo").textContent = "";
    $("quickErr").textContent = describeError(e);
  } finally { setBusy(false); }
}

async function writeQuick() {
  const list = quickValues();
  const replacement = quickBytes(list).subarray(0, QUICK_COUNT * QUICK_REC);
  setBusy(true);
  $("quickErr").textContent = "";
  $("quickInfo").textContent = "Writing. Don't unplug the radio...";
  try {
    const ok = await withLink(async link => {
      const current = await readQuickArea(link);
      const target = planMessageUpdate(current, replacement);
      saveFile(`quick-messages-area-backup-${stamp()}.bin`, current, "application/octet-stream");
      for (let off = 0; off < 5120; off += QUICK_CHUNK) {
        await link.send(CMD_QUICK_WRITE, off, target.subarray(off, off + QUICK_CHUNK), off === 0 ? 10000 : 2000);
        progress((off + QUICK_CHUNK) / 10240);
      }
      const back = await readQuickArea(link);
      await link.end();
      return sameBytes(back, target);
    });
    if (!ok) { $("quickInfo").textContent = ""; $("quickErr").textContent = "The radio didn't read back what was written. Click Write to radio again."; return; }
    quickOnRadio = list;
    fillQuick(list);
    window.UVApp.markMessagesSaved();
    $("quickInfo").textContent = "";
    setNotice("Quick messages written and checked. The radio is restarting.", "ok");
    $("quickInfo").textContent = "Messages written and verified. The radio is restarting.";

  } catch (e) {
    $("quickInfo").textContent = "";
    $("quickErr").textContent = describeError(e) + (e && e.refused ? " Your firmware may be too old for quick messages." : "");
  } finally { setBusy(false); }
}

/* ---------- wiring ---------- */
$("startRadio").addEventListener("click", readFromRadio);
$("startUk").addEventListener("click", () => {
  loadCsvText(UK_CSV, "UK / London list");
  setNotice("UK / London channels loaded in slots 1–26. Write to radio replaces the stored list. The checkboxes control scanning.", "ok");
});
$("startBuiltin").addEventListener("click", () => {
  loadCsvText(BUILTIN_CSV, "Clark County list");
  setNotice("Showing the Clark County list and its bands. Edit anything, then click Write to radio. Channels on your radio that aren't in this list will be removed.", "ok");
});
$("changeList").addEventListener("click", () => { if(!busy){showStart();setNotice("Choose another list. Previous list restores your last list and its edits.");} });
$("previousList").addEventListener("click",()=>{if(!busy)restoreWorkspace(listHistory.back(currentWorkspace()));});
$("nextList").addEventListener("click",()=>{if(!busy)restoreWorkspace(listHistory.forward(currentWorkspace()));});
$("search").addEventListener("input", render);
$("addCh").addEventListener("click", () => openEditor(null, -1));
$("newBand").addEventListener("click", () => openBandDialog(-1));
$("bandOk").addEventListener("click", saveBand);
$("bandCancel").addEventListener("click", () => $("bandDlg").close());
$("bandDelCancel").addEventListener("click", () => $("bandDelDlg").close());
$("bandDelKeep").addEventListener("click", () => finishDeleteBand(true));
$("bandDelAll").addEventListener("click", () => finishDeleteBand(false));
for (const id of ["bName", "bShort"]) $(id).addEventListener("keydown", e => { if (e.key === "Enter") saveBand(); });
$("fDuplex").addEventListener("change", syncEditor);
$("fFreq").addEventListener("input", syncEditor);
$("okBtn").addEventListener("click", applyEditor);
$("cancelBtn").addEventListener("click", () => $("editDlg").close());
$("delBtn").addEventListener("click", () => { $("editDlg").close(); if (editing) deleteChannel(editing); });
$("uploadBtn").addEventListener("click", startUpload);
$("quickBtn").addEventListener("click", openQuick);
$("startQuick").addEventListener("click", openQuick);
$("qRead").addEventListener("click", readQuick);
$("qWrite").addEventListener("click", () => window.UVApp.confirmMessages(writeQuick));
$("qClose").addEventListener("click", () => window.UVApp.showTab("channels"));
$("qDefaults").addEventListener("click", () => { fillQuick(QUICK_DEFAULTS); $("quickInfo").textContent = "Built-in messages filled in. Click Write to radio to put them on the radio."; });
// Escape mustn't close the dialog halfway through a write.
$("quickDlg").addEventListener("cancel", e => { if (busy) e.preventDefault(); });
$("confirmNo").addEventListener("click", () => { $("confirmDlg").close(); pendingTarget = pendingCurrent = null; setNotice("Canceled. Nothing was written."); });
$("confirmYes").addEventListener("click", () => { $("confirmDlg").close(); finishUpload(); });
$("saveCsv").addEventListener("click", () => {
  const text = exportCsv();
  saveFile(`UV-5RM-channels-${stamp()}.csv`, text, "text/csv");
  setDirty(false);
  const lost = exportCsv.lost;
  setNotice("Saved to your Downloads folder, bands included. Open it here later with Load a different list, then Open a file." + (lost ? ` ${lost} channels have tones that file can't hold, so they were saved without tones.` : ""), lost ? "err" : "ok");
});
$("fileIn").addEventListener("change", e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (file) openFile(file);
});
document.querySelector(".filebtn").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("fileIn").click(); }
});
window.addEventListener("resize", placeLogo);
window.addEventListener("beforeunload", e => { if (dirty || busy) { e.preventDefault(); e.returnValue = ""; } });

try { const b = channelsFromCsv(BUILTIN_CSV); $("builtinInfo").textContent = `The ${b.chans.length} channels and ${b.bands.length} bands that come with this repo.`; } catch (e) {}
if (!serialOk) $("noSerial").classList.remove("hidden");
showStart();

async function readQuickArea(link) {
  const bytes = new Uint8Array(8192);
  for (let off = 0; off < bytes.length; off += 64) {
    const reply = await link.send(CMD_FLASH_READ, (QUICK_ADDR + off) / 64);
    if (reply.data.length !== 64) throw new Error("Unexpected app data reply length.");
    bytes.set(reply.data, off);
  }
  return bytes;
}
$("qExport").onclick = () => { saveFile("uv-quick-messages.json", JSON.stringify({version:1,messages:quickValues()},null,2), "application/json"); window.UVApp.markMessagesSaved(); };
$("qImport").onchange = async event => {
  const file=event.target.files[0]; event.target.value=""; if(!file)return;
  try { const data=JSON.parse(await file.text()); if(data.version!==1||!Array.isArray(data.messages)||data.messages.length!==10||data.messages.some(x=>typeof x!=="string"))throw new Error("Expected a version 1 file with ten messages."); fillQuick(data.messages.map(quickClean)); $("quickInfo").textContent="File opened. Nothing has been written to the radio."; } catch(error){$("quickErr").textContent=error.message;}
};
buildQuickList(); fillQuick(QUICK_DEFAULTS);
$("quickInfo").textContent="Built-in messages. Read your radio to see its saved messages.";
window.UVChannels={openQuick, readFromRadio, loadCsvText, isDirty:()=>dirty || listHistory.hasUnsaved(),
  codec:{encode,decode,encodeBand,decodeBands,buildTable,channelsFromCsv,channelsFromTable,quickBytes,quickFromBytes,crc16,makeFrame,touchedSectors,sameBytes},
  fixtures:{uk:UK_CSV,clark:BUILTIN_CSV,quick:QUICK_DEFAULTS}, Link, writeSectors, readQuickArea};
window.UVApp.markMessagesSaved();

})();
