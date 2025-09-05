<?php


// Set the timezone
//require_once('library/dompdf/autoload.inc.php');
//include 'library/tcpdf/tcpdf.php';
//use Dompdf\Dompdf as Dompdf;

date_default_timezone_set('Africa/Johannesburg');
require_once('database.php');

    //require_once('defines.php');
    //Function to check if the request is an AJAX request
    function is_ajax() {
    return isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) == 'xmlhttprequest';
    }

    function StringToBoolean($string)
    {
        switch ($string && trim(strtolower($string)))
        {
            case "true":
            case "yes":
            case "1":
                return true;
                break;
            case "false":
            case "no":
            case "0":
            case null:
                return false;
                break;
            default:
                return false;
        }
    }

    function getSalt($saltLength) {
        $charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\][{}\'";:?.>,<!@#$%^&*()-_=+|';
        $randStringLen = $saltLength;

        $randString = "";
        for ($i = 0; $i < $randStringLen; $i++) {
            $randString .= $charset[mt_rand(0, strlen($charset) - 1)];
        }

        return $randString;
    }

    function IsSessionValid($memberID, $strSession,$uType)
    {
        $db = new PDO('mysql:host=localhost;dbname=siwelabr_wfm',"siwelabr_wfmAdmin","W6gMaPn3H2BpcTd");
        $Query = "SELECT * FROM sessions WHERE user_id = '$memberID' AND uid = '$strSession' AND user_type = '$uType'";
        $data = $db->query($Query);
        $row = $data->fetch(PDO::FETCH_ASSOC);
        if($row){
            return  true;
        }else {
            return false;
        }
    }

    // Random String Generator
    function GenerateRandomString()
    {
        $string = '';
        $salt = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890";
        //srand((double)microtime()*1000000);
        $i = 0;
        while ($i < 7)
        {
            $num = rand() % strlen($salt);
            $tmp = substr($salt, $num, 1);
            $string = $string . $tmp;
            $i++;
        }
        return $string;
    }


    // Email Templates
    function generateEmailTemplate($user, $message) {
        $user = htmlspecialchars($user, ENT_QUOTES, 'UTF-8');
        $message = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');

        $emailTemplate = <<<HTML
        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="100%" align="center" bgcolor="#eff2f7" border="0">
            <tbody>
                <tr>
                    <td style="margin: 0" height="30" valign="top" align="center"><br></td>
                </tr>
                <tr>
                    <td style="margin: 0" valign="top" width="600" align="center">
                        <table style="max-width: 600px; border: 1px solid rgb(240,241,246); border-collapse: collapse;" cellspacing="0" cellpadding="0" align="center" border="0">
                            <tbody>
                                <tr>
                                    <td style="max-width: 600px; margin: 0" bgcolor="#ffffff" valign="top" width="600" align="center">
                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="100%" align="center" border="0">
                                            <tbody>
                                                <tr>
                                                    <td style="margin: 0" bgcolor="#38414a" valign="top" align="center">
                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="95%" align="center" border="0">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="margin: 0" height="18" valign="top"><br></td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" valign="top">
                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" align="center" border="0">
                                                                            <tbody>
                                                                                <tr>
                                                                                    <td style="margin: 0">
                                                                                        <h1 style="color: rgb(255,255,255); margin: auto">Best Of Rine Communication<br></h1>
                                                                                    </td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" height="15" valign="top"><br></td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style="margin: 0" valign="top" align="center">
                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="92%" align="center" border="0">
                                                            <tbody>
                                                                <tr>
                                                                    <td style="margin: 0" valign="top" align="center">
                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="100%" align="center">
                                                                            <tbody>
                                                                                <tr>
                                                                                    <td style="margin: 0" valign="top">
                                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="90%">
                                                                                            <tbody>
                                                                                                <tr></tr>
                                                                                            </tbody>
                                                                                        </table>
                                                                                    </td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td style="margin: 0" valign="top">
                                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="100%" border="0">
                                                                                            <tbody>
                                                                                                <tr>
                                                                                                    <td style="margin: 0" height="25"><br></td>
                                                                                                </tr>
                                                                                                <tr>
                                                                                                    <td style="font-size: 13px; font-family: Roboto, Arial; color: rgb(102,102,102); margin: 0; line-height: 19px">
                                                                                                        <span>Dear&nbsp;<strong>$user :</strong><br></span>
                                                                                                    </td>
                                                                                                </tr>
                                                                                            </tbody>
                                                                                        </table>
                                                                                    </td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td style="margin: 0" valign="top">
                                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="100%" border="0">
                                                                                            <tbody>
                                                                                                <tr>
                                                                                                    <td style="margin: 0" height="25"></td>
                                                                                                </tr>
                                                                                                <tr>
                                                                                                    <td style="font-size: 13px; font-family: Roboto, Arial; color: rgb(102,102,102); margin: 0; line-height: 19px">
                                                                                                        <span>$message<br></span>
                                                                                                    </td>
                                                                                                </tr>
                                                                                            </tbody>
                                                                                        </table>
                                                                                    </td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td style="margin: 0" valign="top"><br></td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" valign="top" align="center">
                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" align="center" border="0">
                                                                            <tbody>
                                                                                <tr>
                                                                                    <td style="margin: 0" bgcolor="#f1556c" height="40" width="288" align="center">
                                                                                        <a style="font-size: 14px; font-family: Roboto, Arial; text-transform: uppercase; color: rgb(255,255,255); display: block; line-height: 40px; text-decoration-line: none" href="#" target="_blank" rel="noreferrer">CLICK TO VIEW</a>
                                                                                    </td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="border-bottom: rgb(238,238,238) 1px solid; margin: 0" height="25"><br></td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" height="23"><br></td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" valign="top">
                                                                        <table style="border-collapse: collapse" cellspacing="0" cellpadding="0" width="90%">
                                                                            <tbody>
                                                                                <tr>
                                                                                    <td style="font-size: 12px; font-family: Roboto, Arial; font-weight: 600; color: rgb(51,51,51); margin: 0; line-height: 18px" valign="top">
                                                                                        Thank You,<br>
                                                                                        <span>Best Of Rine Admin, for any queries contact us on info@bestofrine.co.za</span>
                                                                                    </td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td style="margin: 0" height="32"><br></td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
                <tr>
                    <td style="margin: 0" height="30" valign="top" align="center"><br></td>
                </tr>
            </tbody>
        </table>
        HTML;

        return $emailTemplate;
    }

    function emailService($emailTo,$strSubject,$emailContent){
        // Define the user and message

        // Generate the email content
        //$emailContent = generateEmailTemplate($user, $message);

        // Email details
        $to = 'system@bestofrine.co.za';
        $subject = $strSubject;
        $headers = "MIME-Version: 1.0" . "\r\n";
        $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
        $headers .= 'From: <'.$emailTo.'>' . "\r\n";

        // Send email
        if(mail($to, $subject, $emailContent, $headers)) {
            echo 'Email has been sent successfully.';
        } else {
            echo 'Email sending failed.';
        }
    }
    //Error methods
    function response($responceCode){
        $result = array();
        switch ($responceCode){
            case 0:
                $result["flag"] = false;
                $result["type"] = "error";
                $result["title"] = "Error";
                $result["msg"] = "System Error Try again";
                return $result;
            break;
            case 1:
                $result["flag"] = true;
                $result["type"] = "success";
                $result["title"] = "Done!";
                $result["msg"] = "Records updated successfully";
                return $result;
            break;
            case 2:
                $result["flag"] = false;
                $result["type"] = "warning";
                $result["title"] = "Error";
                $result["msg"] = "Username / Password incorrect";
                return $result;
            break;
            case 3:
                $result["flag"] = false;
                $result["type"] = "info";
                $result["title"] = "Error";
                $result["msg"] = "Account not active";
                return $result;
            break;
            case 4:
                $result["flag"] = false;
                $result["type"] = "error";
                $result["title"] = "Error";
                $result["msg"] = "Thats was an error processing your request";
                return $result;
            break;
            case 5:
                $result["flag"] = false;
                $result["type"] = "info";
                $result["title"] = "Duplicate";
                $result["msg"] = "Record Already exists with entered details";
                return $result;
            break;
            case 6:
                $result["flag"] = true;
                $result["type"] = "success";
                $result["title"] = "Done";
                $result["msg"] = "Note added successfully";
                return $result;
            break;
            case 7:
                $result["flag"] = true;
                $result["type"] = "success";
                $result["title"] = "Barcode Generated";
                $result["msg"] = "Client barcodes were generated successfully";
                return $result;
            break;
        }
    }

    function responceCustom($rsObject){
        $result = array();

        $result["flag"] = $rsObject["flag"];
        $result["type"] = $rsObject["type"];
        $result["title"] = $rsObject["title"];
        $result["msg"] = $rsObject["msg"];
        return $result;

    }

    function responceException($msg){
        $result = array();

        $result["flag"] = true;
        $result["type"] = "error";
        $result["title"] = "Oops!";
        $result["msg"] = $msg;
        return $result;

    }

    function generateBarcodeImage($newBarcode)
    {
        require '../../vendor/autoload.php';
        $return = array();
        $generatorHTML = new Picqer\Barcode\BarcodeGeneratorHTML();
        $return["html"] = $generatorHTML->getBarcode($newBarcode, $generatorHTML::TYPE_CODE_128);
        $generatorPNG = new Picqer\Barcode\BarcodeGeneratorPNG();
        file_put_contents('../waybills/' . $newBarcode . '.png', $generatorPNG->getBarcode($newBarcode, $generatorPNG::TYPE_CODE_128, 3, 50));
        $return["img"] = $newBarcode . '.png';
        return $return;
    }

    function generateBarcode() {
    
        $min = pow(10, 9);
        $max = pow(10, 10) - 1;
        return mt_rand($min, $max);
    }

    function getCurrentDate() {
        return date('dmY');
    }

    function GenRefNumber($num) {
        // Pad the input number with leading zeroes to make it 6 digits
        $paddedNum = str_pad($num, 6, '0', STR_PAD_LEFT);
    
        return $paddedNum;
    }
  
    // Function to read the error log and return its content
    function readErrorLog() {
        $filePath = 'error_log';
        // Check if the file exists
        if (file_exists($filePath)) {
            // Read the file content
            $content = file_get_contents($filePath);
            // If the file is empty, return a message
            if ($content === false || $content === '') {
                return "The error log is empty or cannot be read.";
            }
            // Return the content of the file
            return nl2br(htmlspecialchars($content));
        } else {
            return "Error log file not found.";
        }
    }

    function generateEAN13Barcode() {
        // Generate the first 12 digits randomly
        $number = '';
        for ($i = 0; $i < 12; $i++) {
            $number .= rand(0, 9);
        }

        // Calculate the check digit
        $checkDigit = calculateEAN13CheckDigit($number);
        $barcode = $number . $checkDigit;

        return $barcode;
    }

    function calculateEAN13CheckDigit($number) {
        $sum = 0;

        // Sum up the digits based on their positions
        for ($i = 0; $i < strlen($number); $i++) {
            $digit = (int)$number[$i];
            // Odd position (1, 3, 5...) add normally; even position (2, 4, 6...) add * 3
            $sum += ($i % 2 === 0) ? $digit : $digit * 3;
        }

        // Calculate the check digit
        $checkDigit = (10 - ($sum % 10)) % 10;

        return $checkDigit;
    }

   
    function sendQuote($customerName,$LinkID){
        $invoiceLink = "https://imogene.co.za/bms/Web/docview.html?".$LinkID; 
        // Email HTML Template
        $emailTemplate = <<<HTML
                <!DOCTYPE html>
                <html lang="en">
                <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Best Of Rine - Quotation Notification</title>
                <style>
                    body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    margin: 0;
                    padding: 0;
                    background-color: #f9f9f9;
                    }
                    .email-container {
                    max-width: 600px;
                    margin: 20px auto;
                    padding: 20px;
                    background-color: #fff;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                    }
                    .header {
                    text-align: center;
                    margin-bottom: 20px;
                    }
                    .header img {
                    max-width: 150px;
                    }
                    .header h1 {
                    font-size: 24px;
                    color: #004aad;
                    margin: 10px 0;
                    }
                    .content {
                    margin-bottom: 20px;
                    }
                    .content p {
                    margin: 10px 0;
                    }
                    .invoice-link {
                    display: inline-block;
                    margin: 20px 0;
                    padding: 5px 10px;
                    background-color: #004aad;
                    color: #fff;
                    text-decoration: none;
                    border-radius: 2px;
                    }
                    .footer {
                    text-align: center;
                    font-size: 11px;
                    color: #777;
                    margin-top: 20px;
                    }
                </style>
                </head>
                <body>
                <div class="email-container">
                    <div class="header">
                    <img src="https://imogene.co.za/bms/Web/assets/img/bestofrine.png" alt="Imogene Logo">
                    </div>
                    <div class="content">
                    <p>Dear $customerName,</p>
                    <p>We hope this message finds you well. This is to inform you that a quotation has been successfully generated for your attention, and is now available.</p>
                    <p>Please find below the link to access and download your quotation:</p>
                    <a href="$invoiceLink" class="invoice-link">View Quotation</a>
                    <p>If you have any questions or require further assistance regarding your quotation, please do not hesitate to contact our customer support team at <a href="mailto:bonolo@imogene.co.za">bonolo@imogene.co.za</a> or call us at <strong>+2783 740 2664</strong>.</p>
                    <p>Thank you for choosing <strong>Best Of Rine</strong> for your travel needs. We appreciate your trust in our services and look forward to serving you.</p>
                    <P>
                    <a href="content/csd.pdf" class="invoice-link">CSD document</a> |
                    <a href="content/asata.pdf" class="invoice-link">ASATA document</a> |
                    <a href="content/iata.pdf" class="invoice-link">IATA document</a>
                    </P>
                    <p>Best regards,</p>
                    <p><strong>Best Of Rine Team</strong></p>
                    </div>
                    <div class="footer">
                    <p>&copy; 2023 Best Of Rine. All rights reserved.</p>
                    <p>You are receiving this email because you are a valued customer of Best Of Rine.</p>
                    </div>
                </div>
                </body>
                </html>
                HTML;
                return $emailTemplate;
    }
    
    function sendEmail($heading, $name, $to, $subject, $body) {
        try {
            // Validate input parameters
            if (empty($to) || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
                throw new Exception("Invalid recipient email address");
            }
            if (empty($subject)) {
                throw new Exception("Email subject cannot be empty");
            }
            if (empty($body)) {
                throw new Exception("Email body cannot be empty");
            }

            // Email content
            $htmlContent = $body; //createEmailBody($name, $heading, $body);
            if (empty($htmlContent)) {
                throw new Exception("Failed to create email body");
            }

            // Email headers
            $headers = "MIME-Version: 1.0" . "\r\n";
            $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
            $headers .= "From: info@bestofrine.co.za" . "\r\n";

            // Send email
            $result = mail($to, $subject, $htmlContent, $headers);
            if (!$result) {
                //throw new Exception("Failed to send email");
                return false;
            }

            return true;
        } catch (Exception $e) {
            // Log the error with file and line information
            customErrorLog(
                "Email sending failed: " . $e->getMessage(),
                'ERROR',
                __FILE__,
                __LINE__
            );
            return false;
        }
    }
?>
