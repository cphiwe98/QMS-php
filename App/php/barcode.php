<?php
require '../../vendor/autoload.php';

$generator = new Picqer\Barcode\BarcodeGeneratorHTML();
$barcode =  $generator->getBarcode('DNR0057896', $generator::TYPE_CODE_128);

echo $barcode;
// use Picqer\Barcode\BarcodeGeneratorPNG;

// // $generator = new BarcodeGeneratorPNG();
// // $barcode = $generator->getBarcode('123456789', $generator::TYPE_CODE_128);

// // Save the barcode as a PNG file
// file_put_contents('barcode.png', $barcode);

// // Output the barcode as a PNG image directly to the browser
// header('Content-Type: image/png');
// echo $barcode;
$redColor = [255, 0, 0];

$generator = new Picqer\Barcode\BarcodeGeneratorPNG();
file_put_contents('../waybills/DNR0057897.png', $generator->getBarcode('DNR0057897', $generator::TYPE_CODE_128, 3, 50));