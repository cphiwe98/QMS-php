<?php
//header( "Location: ../" );
//exit ;
$nExp = 1;
include 'library/tcpdf/tcpdf.php';

$pdf = new TCPDF('p','mm','A4');

$pdf->setPrintHeader(false);
$pdf->setPrintFooter(false);

//add page
$pdf->Addpage();

//Add Content
//Title
//$pdf->SetFillColor(215, 235, 255);
//$pdf->SetFont('Helvetica','',14);
$pdf->Image('../img/logo.png',50,10);
//$pdf->Cell(190,10,"SRM Financial Brokers Needs Analysis",0,1,'C');

$pdf->SetFont('Helvetica','',8);
$pdf->Cell(190,20," ","B",10,'C');

$pdf->SetFont('Helvetica','',6);
$pdf->Cell(95,3,"Flora Centre",0);
$pdf->Cell(95,3,"P O Box 2389",0);
$pdf->Ln();
$pdf->Cell(95,3,"1st Floor (Office no: 101-109)",0);
$pdf->Cell(95,3,"Florida Hills",0);
$pdf->Ln();
$pdf->Cell(95,3,"Cnr Ontdekkers and Conrad Rd	",0);
$pdf->Cell(95,3,"1716",0);
$pdf->Ln();
$pdf->Cell(95,3,"Florida North",0);
$pdf->Cell(95,3,"Tel: 011 672 0122",0);
$pdf->Ln();
$pdf->Cell(95,3,"",0);
$pdf->Cell(95,3,"Fax: 011 672 0145",0);
$pdf->Ln();
$pdf->Cell(95,3,"VAT No.  4540255371  ",0);
$pdf->Cell(95,3,"Cell: 083-680-6023",0);
$pdf->Ln();
$pdf->Cell(95,3,"FSB License No. 39500",0);
$pdf->Cell(95,3,"Email: srm@srmfinancialbrokers.co.za",0);
$pdf->Ln();
$pdf->Cell(190,1," ","B");
$pdf->Ln(5);$pdf->Ln();$pdf->Ln();
$pdf->Ln(2);
$pdf->SetFont('Helvetica','',8);
$pdf->Cell(50,5,"REF NO : ");
$pdf->Cell(30,5,"23832","B",1);

$pdf->Cell(50,5,"DATE OF ENTRY / START DATE : ");
$pdf->Cell(30,5,"15 / SEP / 2020","B",1);

$pdf->Cell(190,10,"FULL CLIENT NAME as per ID document: ",0,1);
$pdf->Cell(80,5,"Mr Frans Johannes Jacobs","B",1);
$pdf->Ln();
$pdf->Cell(190,5,"INFORMATION : ",0,1);
$pdf->Cell(190,5,"Far far away, behind the word mountains, far from the countries Vokalia and Consonantia, there. Separated they live in LLLLLL  LLL  LLL","B",1,"L");
$pdf->Cell(190,5,"INFO GOES HERE","B",1,"C");
$pdf->Cell(190,5,"INFO GOES HERE","B",1,"C");
$pdf->Cell(190,5,"INFO GOES HERE","B",1,"C");
$pdf->Cell(190,5,"INFO GOES HERE","B",1,"C");
$pdf->Ln();

$pdf->Cell(50,5,"POSTAL ADDRESS : ");
$pdf->Cell(120,5,"12 PLACE STREET","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"RESIDENTIAL ADDRESS : ");
$pdf->Cell(120,5,"12 PLACE STREET","B",1);
$pdf->Ln();

$pdf->Cell(50,5,"TELEPHONE (H) ");
$pdf->Cell(20,5,"0112365478","B");
$pdf->Cell(10,5," (W) ");
$pdf->Cell(20,5,"0117126575","B");
$pdf->Cell(12,5," (CELL) ");
$pdf->Cell(20,5,"0117126575","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"EMAIL : ");
$pdf->Cell(50,5,"monty@rambau@co.za","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"IDENTITY NUMBER : ");
$pdf->Cell(50,5,"8105115518085","B",1);
$pdf->Ln();
$pdf->Cell(30,5,"MARITAL STATUS : ");
$pdf->Cell(50,5,"MARRIED","B");
$pdf->Cell(50,5,"CORRESPONDENCE LANGUAGE : ");
$pdf->Cell(50,5,"VENDA","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"INCOME TAX NO : ");
$pdf->Cell(50,5,"12345678987456","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"OCCUPATION :  ");
$pdf->Cell(50,5,"MINING MANAGER","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"OCCUPATION Description / Duties :  ");
$pdf->Cell(120,5,"MINING MANAGER","B",1);
$pdf->Ln();
$pdf->Cell(10,5,"ADMIN ");
$pdf->Cell(6,5,"99","B");
$pdf->Cell(10,5,"%",0,"L");
$pdf->Cell(15,5,"PHYSICAL ");
$pdf->Cell(6,5,"100","B");
$pdf->Cell(10,5,"%",0,"L");
$pdf->Cell(15,5,"TRAVEL ");
$pdf->Cell(6,5,"99","B");
$pdf->Cell(10,5,"%",0,"L",1);
$pdf->Ln();
$pdf->Ln();
$pdf->Cell(50,5,"MONTHLY INCOME: R");
$pdf->Cell(50,5,"99 9999","B",1);
$pdf->Ln();
$pdf->Cell(50,5,"DOCTOR'S NAME : ");
$pdf->Cell(40,5,"DR JJ JOHNSON","B",0,"C");
$pdf->Cell(50,5,"TELEPHONE : ",0,0,"R");
$pdf->Cell(30,5,"0112345678","B",1);



// $html = '
//   <table>
//     <tr>
//       <th>heading</th>
//       <th>heading</th>
//     </tr>
//     <tr>
//       <td>Content</td>
//       <td>Description</td>
//     </tr>
//   </table>
//   <style>
//     table {
//         border-collapse:collapse;
//     }
//     th,td {
//       border:1px solid #888;
//     }
//     table tr th {
//       background-color:#888;
//       color:#fff;
//       font-weight:bold;
//     }
//   </style>
//   ';

//   $pdf->WriteHTMLCell(190,0,'','',$html,0);
//output
$pdf->output();
