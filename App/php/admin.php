<?php
    //require_once('../defines.php');
require_once('methods.php');
require_once('database.php');

    $return = array();
    $sessionID = null;


    if (isset($_POST["process"]))   //Checks if process value exists
    {
        $process = $_POST["process"];
        if( $process == "provinces")
    {
        $query = "SELECT * FROM sys_provinces";
        $data = $db->query($query);
        $return = array();
        foreach($data as $row){
            $return[] = $row;
        }
    }
        else if( $process == "getCombo")
        {
            $tblName = $_POST['cbDesc'];
            $colID = $_POST['cbInd'];
            $colName =$_POST['cbDesc1'];

            $query = "SELECT $colID as 'uid',$colName as 'name' FROM $tblName";
            //$query = "CALL spComboBox($colID,$colName,$tblName)";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }
        else if( $process == "status")
        {
            $query = "SELECT * FROM status";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }
        else if( $process == "getManagement")
        {
            $query = "SELECT * FROM members WHERE regType = 84 and isDeleted = 0";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        //************************************************/
        //******** Staff *****************/
        //************************************************/
        else if( $process == "allStaff")
        {
            $query = "CALL spGetAllStaff()";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "get_helper")
        {
            $experience = array();
            $helperID =$_POST['helperID'];
            $query = "CALL spGetRepDetails($helperID)";
            //$data = $db->query($query);
            $data = $db->prepare($query);
            $data->execute();
            $rs = $data->fetchAll(PDO::FETCH_ASSOC);
            foreach($rs as $row){
                $return[0] = $row;
            }

            $query = "CALL spGetRepRole($helperID)";
            $data = $db->prepare($query);
            $data->execute();
            $rs = $data->fetchAll(PDO::FETCH_ASSOC);
            foreach($rs as $row){
                $experience[] = $row;
            }
            $return[1] = $experience;
        }

        else if( $process == "all_members")
        {
            $query = "CALL spGetAllMembers()";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "registerNew")
        {
            $fname = $_POST['strName'];
            $email =$_POST['strEmail'];
            $registerAS =$_POST['drpRegisterAs'];
            $DOB =$_POST['strDate'];
            $inPwrd =$_POST['strConfirmPwd'];

            // Check if the user has registered
            $Query = $db->prepare("SELECT member_id from members where email = :email1");
            $Query->bindParam(':email1', $email);
            $Query->execute();
            if($Query->rowCount() > 0) {
                $return["msgCode"] = 0;
                $return["msg"] = "Email address already registered";
            }else{
                // Check if the user has registered
                $Query = $db->prepare("SELECT name from helpers where email = :email");
                $Query->bindParam(':email', $email);
                $Query->execute();
                if($Query->rowCount() > 0)
                {
                    $return["msgCode"] = 0;
                    $return["msg"] = "Account request already registered";
                }
                else
                {
                    // prepare sql and bind parameters
                    $UID = uniqid();
                    $salt = getSalt(10);
                    $newPwrd = $inPwrd . $salt;
                    $hashedPassword = md5($newPwrd);
                    $query = "INSERT INTO members(username, email,DOB , password, salt, date_created, date_updated, status, createID, uid, regType)
                              VALUES (:name,:email,:DOB,:hashedPassword,:salt,NOW(),NOW(),3,0,:GUID,:registerAS)";
                    $statement = $db->prepare($query);
                    $statement->bindParam(':name',$fname);
                    $statement->bindParam(':email',$email);
                    $statement->bindParam(':registerAS',$registerAS);
                    $statement->bindParam(':DOB',$DOB);
                    $statement->bindParam(':hashedPassword',$hashedPassword);
                    $statement->bindParam(':salt',$salt);
                    $statement->bindParam(':GUID',$UID);
                    $statement->execute();
                    //$statement->closeCursor();
                    if($statement){
                        //if(SendRegistrationConfirmation($email,$fname)){
                            $return["msgCode"] = 1;
                            $return["msg"] = "Request registered, you will receive further communication via email";
                        //}else{
                            // $return["msgCode"] = 1;
                            // $return["msg"] = "Request registered, However there was an error sending email";
                        //}
                    }
                    else{
                        $return["msgCode"] = 2;
                        $return["msg"] = "Database Error";
                    }

                }
            }


        }
        else if( $process == "updateAdmin")
        {
            $requestor = $_POST['requestor'];
            $contact = trim($_POST['contact']);
            $email = trim($_POST['email']);
            $address = $_POST['address'];
            $city = $_POST['city'];
            $province = $_POST['province'];
            $updateID = $_POST['updateID'];
            $memberID = $_POST['memberID'];
            $status = $_POST['status'];

            $Query = $db->prepare("UPDATE members SET date_updated = NOW(),
                  username = :requestor,update_id = :updateID,contact = :contact,email = :email,address = :address,
                    city = :city,province = :province,status = :status WHERE member_id = :memberID");
            $Query->bindParam(':requestor', $requestor);
            $Query->bindParam(':contact', $contact);
            $Query->bindParam(':email', $email);
            $Query->bindParam(':address', $address);
            $Query->bindParam(':city', $city);
            $Query->bindParam(':province', $province);
            $Query->bindParam(':memberID', $memberID);
            $Query->bindParam(':status', $status);
            $Query->bindParam(':updateID', $updateID);
            $Query->execute();
            if ($Query) {
                $return["flag"] = true;
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "Admin details have been updated";
            } else {
                $return["flag"] = false;
                $return["title"] = "Update Error";
                $return["type"] = "error";
                $return["msg"] = "There was an error updating Admin details, Please try again later.";
            }

        }
        else if( $process == "addAdminNote")
        {

            $comments = $_POST['comments'];
            $updateID = $_POST['updateID'];
            $memberID = $_POST['memberID'];

            $Query = $db->prepare("INSERT INTO members_notes (memberID, comments, date_created, createID) VALUES
                            (:memberID,:comments,NOW(),:updateID)");
            $Query->bindParam(':memberID', $memberID);
            $Query->bindParam(':updateID', $updateID);
            $Query->bindParam(':comments', $comments);
            $Query->execute();
            if ($Query){
                $return["flag"] = true;
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "New admin note added";
            }else{
                $return["flag"] = false;
                $return["title"] = "Oops!";
                $return["type"] = "error";
                $return["msg"] = "There was an error saving your note. Please try again";
            }

        }
        else if( $process == "viewAdminNotes")
        {
            $memberID = $_POST['memberID'];
            $helpers = array();
            $notes = array();

            $query = "SELECT m.username,DATE_FORMAT(a.date_created, \"%d %M %Y\") AS date_created,a.comments
                        FROM members_notes a
                        LEFT JOIN members m ON a.createID = m.member_id
                        where a.memberID = '$memberID'";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $notes[] = $row;
            }
            $return['notes'] = $notes;

            $query = "SELECT a.UID,a.name,DATE_FORMAT(a.date_created,' %d %b %Y %H:%i:%s') AS dateCreated,s.name AS status,m.username
            FROM helpers a
            INNER JOIN status s ON a.`status` = s.SID
            LEFT JOIN members m ON a.updateID = m.member_id
                                    where a.uid = '$memberID'";
            $data = $db->query($query);
            foreach($data as $row){
                $helpers[] = $row;
            }
            $return['helpers'] = $helpers;
        }
        //************************************************/
        //******** End Clients *****************/
        //************************************************/

       
        //******** Clients *****************/
        //************************************************/
        else if( $process == "newClient")
        {
            $repID = $_POST['repID'];
            $name = $_POST['name'];
            $contact = $_POST['contact'];
            $email =$_POST['email'];
            $address =$_POST['address'];
            $city = $_POST['city'];
            $province = $_POST['province'];
            $notes = $_POST['notes'];
            $updateID = $_POST['updateID'];

            $query = "INSERT INTO clients(name,repID, contact,email,address,city, province, status, date_created,
                      date_updated,notes,createID,update_id)
                          VALUES (:name,:repID,:contact,:email,:address,:city,:province,1,NOW(),NOW(),:notes,:updateID,:updateID)";
            $statement = $db->prepare($query);
            $statement->bindParam(':name', $name);
            $statement->bindParam(':repID', $repID);
            $statement->bindParam(':contact', $contact);
            $statement->bindParam(':email', $email);
            $statement->bindParam(':address', $address);
            $statement->bindParam(':city', $city);
            $statement->bindParam(':province', $province);
            $statement->bindParam(':notes', $notes);
            $statement->bindParam(':updateID', $updateID);
            $statement->execute();
            //$statement->closeCursor();
            if ($statement) {
                $return["flag"] = true;
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "New client added successfully";
            }
            else
            {

                $return["flag"] = false;
                $return["title"] = "Error";
                $return["type"] = "error";
                $return["msg"] = "Error saving new client information";

            }
        }


        //************************************************/
        //******** End Clients *****************/
        //************************************************/
        else if( $process == "getDashStats")
        {
            $query = "SELECT r.bisID,c.surname AS CLIENT,CONCAT(s.name,' : ',p.name)  AS pPackage,r.`status`,stat.name AS descStatus,DATE_FORMAT(r.date_created,' %d %m %Y') AS dateCaptured,
            r.lumpsum,r.premium,r.commTotal,r.expectedPayMonth,rep.name AS repName,rep.UID AS repID
            FROM bisregister r
            LEFT JOIN clients c ON c.clientID = r.clientID
            LEFT JOIN sys_lookups s ON s.uid = r.company
            LEFT JOIN sys_lookups p ON p.uid = r.product
            LEFT JOIN sys_lookups stat ON stat.uid = r.`status`
            LEFT JOIN helpers rep ON r.repID = rep.UID
            LEFT JOIN members cap ON cap.member_id = r.updateID
            LEFT JOIN helpers a ON cap.profile = a.UID ORDER BY r.date_updated";
            $data = $db->query($query);
            $bizReg = array();
            foreach($data as $row){
                $bizReg[]  = $row;
            }
            $return['bizReg'] = $bizReg;
            $query = "SELECT r.repID,COUNT(*) AS bizCount,CONCAT(rep.name,' ',rep.surname) AS repName,ROUND(SUM(r.lumpsum),2) AS lumpsum
            FROM bisregister r
           LEFT JOIN helpers rep ON r.repID = rep.UID
           WHERE r.`status` != 102
            GROUP BY r.repID,rep.name ORDER BY SUM(r.lumpsum) desc LIMIT 5";
            $data = $db->query($query);
            $requests = array();

            foreach($data as $row){
                $requests[] = $row;
            }
            $return['repStats'] = $requests;
        }

        else if( $process == "chkClient")
        {
            $strEmail = trim($_POST["strEmail"]);

            $Query = "SELECT name,clientID from clients WHERE `email` = '$strEmail' LIMIT 1";
            $data = $db->query($Query);
            $sdata = $data->fetch();
            if(!$sdata)
            {
                $return["flag"] = false;
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "Email provided is not registered on the system";
            }
            else
            {
                $Results = ($sdata);
                $return["flag"] = true;
                $return["clientID"] = $Results["clientID"];
            }
        }

        else if( $process == "updateHelper")
        {
            $typeUpdate = $_POST['typeUpdate'];
            $helperID = $_POST['helperID'];
            $updateID = $_POST['updateID'];

            if($typeUpdate == 1){
                $txtName = $_POST['txtName'];
                $txtSurname = $_POST['txtSurname'];
                $txtCitizen = $_POST['txtCitizen'];
                $txtID =$_POST['txtID'];
                $txtRate =$_POST['txtRate'];
                $txtContact =$_POST['txtContact'];
                $txtEmail =$_POST['txtEmail'];
                $txtGender =$_POST['txtGender'];
                $txtAboutHelper =$_POST['txtAboutHelper'];

                $Query = $db->prepare("UPDATE helpers SET name = :txtName,surname = :txtSurname,
                      contact = :txtContact,email = :txtEmail,PID = :txtID,gender = :txtGender,citizen = :txtCitizen,
                      rate = :txtRate,about = :txtAboutHelper,update_id= :updateID,date_updated= NOW()
                      WHERE UID = :helperID");
                $Query->bindParam(':txtName', $txtName);
                $Query->bindParam(':txtSurname', $txtSurname);
                $Query->bindParam(':txtCitizen', $txtCitizen);
                $Query->bindParam(':txtID', $txtID);
                $Query->bindParam(':txtRate', $txtRate);
                $Query->bindParam(':txtContact', $txtContact);
                $Query->bindParam(':txtEmail', $txtEmail);
                $Query->bindParam(':txtGender', $txtGender);
                $Query->bindParam(':txtAboutHelper', $txtAboutHelper);
                $Query->bindParam(':helperID', $helperID);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                if ($Query){
                    $return["flag"] = true;
                    $return["title"] = "Done";
                    $return["type"] = "success";
                    $return["msg"] = "Personal Information Updated";
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Update Error";
                    $return["type"] = "error";
                    $return["msg"] = "There was an error updating information, Please try again later.";
                }
            }

            if($typeUpdate == 2){
                $iceName = $_POST['iceName'];
                $iceAddress = $_POST['iceAddress'];
                $iceSuburb = $_POST['iceSuburb'];
                $iceCity =$_POST['iceCity'];
                $icedrpProvince =$_POST['icedrpProvince'];
                $iceContact =$_POST['iceContact'];
                $iceAltContact =$_POST['iceAltContact'];
                $iceRelationship =$_POST['iceRelationship'];

                $Query = $db->prepare("UPDATE ice SET name = :iceName,relationship = :iceRelationship,
                      address = :iceAddress,suburb = :iceSuburb,city = :iceCity,provinceID = :icedrpProvince,contact = :iceContact,
                      alContact = :iceAltContact,update_id= :updateID,date_updated= NOW()
                      WHERE helperID = :helperID");
                $Query->bindParam(':iceName', $iceName);
                $Query->bindParam(':iceAddress', $iceAddress);
                $Query->bindParam(':iceSuburb', $iceSuburb);
                $Query->bindParam(':iceCity', $iceCity);
                $Query->bindParam(':icedrpProvince', $icedrpProvince);
                $Query->bindParam(':iceContact', $iceContact);
                $Query->bindParam(':iceAltContact', $iceAltContact);
                $Query->bindParam(':iceRelationship', $iceRelationship);
                $Query->bindParam(':helperID', $helperID);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                if ($Query){
                    $return["flag"] = true;
                    $return["title"] = "Done";
                    $return["type"] = "success";
                    $return["msg"] = "Next Of Kin Information Updated";
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Update Error";
                    $return["type"] = "error";
                    $return["msg"] = "There was an error updating Next Of Kin information, Please try again later.";
                }
            }

            if($typeUpdate == 3){

                $chkDomestic =$_POST['chkDomestic'];
                $chkMaintenance =$_POST['chkMaintenance'];
                $chkHandyService =$_POST['chkHandyService'];
                $chkIT =$_POST['chkIT'];
                $chkSecurity =$_POST['chkSecurity'];
                $chkEvents =$_POST['chkEvents'];
                $chkCaregiver = $_POST['chkCaregiver'];
                $chkTransportation = $_POST['chkTransportation'];
                $chkBusinessAdmin = $_POST['chkBusinessAdmin'];

                $Query = $db->prepare("UPDATE helpers SET domestic = :chkDomestic,maintenance = :chkMaintenance,
                      handyservice = :chkHandyService,it = :chkIT,security = :chkSecurity,events = :chkEvents,caregiver = :chkCaregiver,
                      transportation = :chkTransportation,businessadmin = :chkBusinessAdmin,update_id= :updateID,date_updated= NOW()
                      WHERE UID = :helperID");
                $Query->bindParam(':chkDomestic',$chkDomestic);
                $Query->bindParam(':chkMaintenance',$chkMaintenance);
                $Query->bindParam(':chkHandyService',$chkHandyService);
                $Query->bindParam(':chkIT',$chkIT);
                $Query->bindParam(':chkSecurity',$chkSecurity);
                $Query->bindParam(':chkEvents',$chkEvents);
                $Query->bindParam(':chkCaregiver',$chkCaregiver);
                $Query->bindParam(':chkTransportation',$chkTransportation);
                $Query->bindParam(':chkBusinessAdmin',$chkBusinessAdmin);
                $Query->bindParam(':helperID', $helperID);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                if ($Query){
                    $return["flag"] = true;
                    $return["title"] = "Done";
                    $return["type"] = "success";
                    $return["msg"] = "Skills Information Updated";
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Update Error";
                    $return["type"] = "error";
                    $return["msg"] = "There was an error updating Skills information, Please try again later.";
                }
            }

            if($typeUpdate == 4){

                $workID =$_POST['workID'];
                $jobdrpCat =$_POST['jobdrpCat'];
                $jobTitle =$_POST['jobTitle'];
                $jobDateFrom =$_POST['jobDateFrom'];
                $jobDateTo =$_POST['jobDateTo'];
                $jobAddress =$_POST['jobAddress'];
                $jobSuburb =$_POST['jobSuburb'];
                $jobCity =$_POST['jobCity'];
                $jobdrpProvince =$_POST['jobdrpProvince'];
                $jobEmployer =$_POST['jobEmployer'];
                $jobSupervisor =$_POST['jobSupervisor'];
                $jobDuties = $_POST['jobDuties'];
                $jobSupervisorContact = $_POST['jobSupervisorContact'];

                $Query = $db->prepare("UPDATE work_experience SET job_cat_id = :jobdrpCat,title = :jobTitle,
                      dateFrom = :jobDateFrom,dateTo = :jobDateTo,address = :jobAddress,suburb = :jobSuburb,city = :jobCity,
                      provinceID = :jobdrpProvince,employer = :jobEmployer,supervisor = :jobSupervisor,supervisorContact = :jobSupervisorContact,
                      duties = :jobDuties,update_id= :updateID,date_updated= NOW()
                      WHERE uid = :workID");
                $Query->bindParam(':jobdrpCat',$jobdrpCat);
                $Query->bindParam(':jobTitle',$jobTitle);
                $Query->bindParam(':jobDateFrom',$jobDateFrom);
                $Query->bindParam(':jobDateTo',$jobDateTo);
                $Query->bindParam(':jobAddress',$jobAddress);
                $Query->bindParam(':jobSuburb',$jobSuburb);
                $Query->bindParam(':jobCity',$jobCity);
                $Query->bindParam(':jobdrpProvince',$jobdrpProvince);
                $Query->bindParam(':jobEmployer',$jobEmployer);
                $Query->bindParam(':jobSupervisor',$jobSupervisor);
                $Query->bindParam(':jobDuties',$jobDuties);
                $Query->bindParam(':jobSupervisorContact',$jobSupervisorContact);
                $Query->bindParam(':workID', $workID);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                if ($Query){
                    $return["flag"] = true;
                    $return["title"] = "Done";
                    $return["type"] = "success";
                    $return["msg"] = "Work Experience Information Updated";
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Update Error";
                    $return["type"] = "error";
                    $return["msg"] = "There was an error updating Work Experience information, Please try again later.";
                }
            }

            if($typeUpdate == 5){

                $jobdrpCat =$_POST['jobdrpCat'];
                $jobTitle =$_POST['jobTitle'];
                $jobDateFrom =$_POST['jobDateFrom'];
                $jobDateTo =$_POST['jobDateTo'];
                $jobAddress =$_POST['jobAddress'];
                $jobSuburb =$_POST['jobSuburb'];
                $jobCity =$_POST['jobCity'];
                $jobdrpProvince =$_POST['jobdrpProvince'];
                $jobEmployer =$_POST['jobEmployer'];
                $jobSupervisor =$_POST['jobSupervisor'];
                $jobDuties = $_POST['jobDuties'];
                $jobSupervisorContact = $_POST['jobSupervisorContact'];

                $query = "INSERT INTO work_experience(helperID, job_cat_id, title, dateFrom, dateTo, address,
                    suburb, city, provinceID, employer, supervisor, supervisorContact, duties, date_created,
                    date_updated, status,create_id) VALUES(:helperID,:jobdrpCat,:jobTitle,:jobDateFrom,:jobDateTo,:jobAddress,
                    :jobSuburb,:jobCity,:jobdrpProvince,:jobEmployer,:jobSupervisor,:jobSupervisorContact,:jobDuties,NOW(),
                    NOW(),1,:updateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':jobdrpCat',$jobdrpCat);
                $statement->bindParam(':jobTitle',$jobTitle);
                $statement->bindParam(':jobDateFrom',$jobDateFrom);
                $statement->bindParam(':jobDateTo',$jobDateTo);
                $statement->bindParam(':jobAddress',$jobAddress);
                $statement->bindParam(':jobSuburb',$jobSuburb);
                $statement->bindParam(':jobCity',$jobCity);
                $statement->bindParam(':jobdrpProvince',$jobdrpProvince);
                $statement->bindParam(':jobEmployer',$jobEmployer);
                $statement->bindParam(':jobSupervisor',$jobSupervisor);
                $statement->bindParam(':jobDuties',$jobDuties);
                $statement->bindParam(':jobSupervisorContact',$jobSupervisorContact);
                $statement->bindParam(':helperID',$helperID);
                $statement->bindParam(':updateID', $updateID);
                $statement->execute();
                if ($statement){
                    $return["flag"] = true;
                    $return["title"] = "Done";
                    $return["type"] = "success";
                    $return["msg"] = "New Work Experience Information Added";
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Update Error";
                    $return["type"] = "error";
                    $return["msg"] = "There was an error saving new  Work Experience information, Please try again later.";
                }
            }

        }

        else if( $process == "uploadDoc")
        {
            $docID = trim($_POST["docID"]);
            $clientID = trim($_POST["clientID"]);
            $bizID = trim($_POST["bizID"]);
            $typeID = trim($_POST["typeID"]);
            $formatID = trim($_POST["formatID"]);
            $summary = trim($_POST["summary"]);
            $actionID = trim($_POST["actionID"]);
            $updateID = trim($_POST["updateID"]);

            if(is_array($_FILES)) {
                if ((($_FILES["file"]["type"] == "image/gif")
                    || ($_FILES["file"]["type"] == "image/jpeg")
                    || ($_FILES["file"]["type"] == "image/jpg")
                    || ($_FILES["file"]["type"] == "image/pjpeg")
                    || ($_FILES["file"]["type"] == "image/x-png")
                    || ($_FILES["file"]["type"] == "image/png")
                    || ($_FILES["file"]["type"] == "application/pdf")
                    || ($_FILES["file"]["type"] == "application/msword")
                    || ($_FILES["file"]["type"] == "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                    && ($_FILES["file"]["size"] < 100000000))) {
                    if (is_uploaded_file($_FILES['file']['tmp_name'])) {
                        $sourcePath = $_FILES['file']['tmp_name'];
                        $filename = $_FILES["file"]["name"];
                        $tmp = explode(".", $filename);
                        $extension = end($tmp);
                        //$newfilename = $bizID . "_" . $filename;
                        $newfilename = uniqid().".".$extension;
                        $targetPath = "../plugin/" . $newfilename;
                        if($actionID == 0){
                            if (move_uploaded_file($sourcePath, $targetPath)) {
                                $query = "INSERT INTO bis_docs(clientid, bizid, typeid, filename,originalName, formatid, createid, updateid,
                                status, datecreated, dateupdated, summary)
                                VALUES (:clientID,:bizID,:typeID,:newfilename,:originalfilename,:formatID,:updateID,:updateID,1,NOW(),NOW(),:summary)";
                                $statement = $db->prepare($query);
                                $statement->bindParam(':docID',$docID);
                                $statement->bindParam(':clientID',$clientID);
                                $statement->bindParam(':bizID',$bizID);
                                $statement->bindParam(':typeID',$typeID);
                                $statement->bindParam(':formatID',$formatID);
                                $statement->bindParam(':summary',$summary);
                                $statement->bindParam(':updateID',$updateID);
                                $statement->bindParam(':newfilename',$newfilename);
                                $statement->bindParam(':originalfilename',$filename);
                                $statement->execute();
                                if ($statement) {
                                    $return["flag"] = true;
                                    $return["title"] = "Done";
                                    $return["type"] = "success";
                                    $return["msg"] = "Document uploaded successfully";
                                } else {
                                    $return["flag"] = true;
                                    $return["title"] = "Process Incomplete";
                                    $return["type"] = "info";
                                    $return["msg"] = "Document uploaded, however could update database. Please upload again";
                                }
                            } else {
                                $return["flag"] = false;
                                $return["title"] = "Something went wrong";
                                $return["type"] = "warning";
                                $return["msg"] = "Could not upload Document, please try again";
                            }
                        }
                       else {
                           if (move_uploaded_file($sourcePath, $targetPath)) {
                               $Query = "UPDATE bis_docs SET clientid=:clientID, bizid=:bizID, typeid=:typeID, filename=:newfilename,
                               originalName=:originalfilename, formatid=:formatID, updateid=:updateID, dateupdated=NOW(), summary=:summary
                               WHERE docID = '$docID'";
                               $data = $db->query($Query);
                               if ($data) {
                                   $return["flag"] = true;
                                   $return["title"] = "Done";
                                   $return["type"] = "success";
                                   $return["msg"] = "Profile photo updated successfully";
                               } else {
                                   $return["flag"] = true;
                                   $return["title"] = "Process Incomplete";
                                   $return["type"] = "info";
                                   $return["msg"] = "Photo uploaded, however could update database. Please upload photo again";
                               }
                           } else {
                               $return["flag"] = false;
                               $return["title"] = "Something went wrong";
                               $return["type"] = "warning";
                               $return["msg"] = "Could not upload Document, please try again";
                           }
                       }
                    }
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Invalid file";
                    $return["type"] = "warning";
                    $return["msg"] = "File must be less than 10MB in size with .jpg, .jpeg, or .pdf file extension";
                }
            }
        }

        else if( $process == "uploadRepo")
        {
            $typeID = trim($_POST["typeID"]);
            $formatID = trim($_POST["formatID"]);
            $Description = trim($_POST["Description"]);
            $updateID = trim($_POST["updateID"]);

            if(is_array($_FILES)) {
                if ((($_FILES["file"]["type"] == "image/gif")
                    || ($_FILES["file"]["type"] == "image/jpeg")
                    || ($_FILES["file"]["type"] == "image/jpg")
                    || ($_FILES["file"]["type"] == "image/pjpeg")
                    || ($_FILES["file"]["type"] == "image/x-png")
                    || ($_FILES["file"]["type"] == "image/png")
                    || ($_FILES["file"]["type"] == "application/pdf")
                    || ($_FILES["file"]["type"] == "application/msword")
                    || ($_FILES["file"]["type"] == "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                    && ($_FILES["file"]["size"] < 100000000))) {
                    if (is_uploaded_file($_FILES['file']['tmp_name'])) {
                        $sourcePath = $_FILES['file']['tmp_name'];
                        $filename = $_FILES["file"]["name"];
                        $tmp = explode(".", $filename);
                        $extension = end($tmp);
                        //$newfilename = $bizID . "_" . $filename;
                        $newfilename = uniqid().".".$extension;
                        $targetPath = "../plugin/" . $newfilename;
                        if($actionID == 0){
                            if (move_uploaded_file($sourcePath, $targetPath)) {
                                $query = "CALL spUploadRepo(:newfilename,:originalfilename,:typeID,:formatID,:Description,:updateID)";
                                $statement = $db->prepare($query);
                                $statement->bindParam(':typeID',$typeID);
                                $statement->bindParam(':formatID',$formatID);
                                $statement->bindParam(':Description',$Description);
                                $statement->bindParam(':updateID',$updateID);
                                $statement->bindParam(':newfilename',$newfilename);
                                $statement->bindParam(':originalfilename',$filename);
                                $statement->execute();
                                if ($statement) {
                                    $return["flag"] = true;
                                    $return["title"] = "Done";
                                    $return["type"] = "success";
                                    $return["msg"] = "Document uploaded successfully";
                                } else {
                                    $return["flag"] = true;
                                    $return["title"] = "Process Incomplete";
                                    $return["type"] = "info";
                                    $return["msg"] = "Document uploaded, however could update database. Please upload again";
                                }
                            } else {
                                $return["flag"] = false;
                                $return["title"] = "Something went wrong";
                                $return["type"] = "warning";
                                $return["msg"] = "Could not upload Document, please try again";
                            }
                        }
                       else {
                           if (move_uploaded_file($sourcePath, $targetPath)) {
                               $Query = "UPDATE bis_docs SET clientid=:clientID, bizid=:bizID, typeid=:typeID, filename=:newfilename,
                               originalName=:originalfilename, formatid=:formatID, updateid=:updateID, dateupdated=NOW(), summary=:summary
                               WHERE docID = '$docID'";
                               $data = $db->query($Query);
                               if ($data) {
                                   $return["flag"] = true;
                                   $return["title"] = "Done";
                                   $return["type"] = "success";
                                   $return["msg"] = "Profile photo updated successfully";
                               } else {
                                   $return["flag"] = true;
                                   $return["title"] = "Process Incomplete";
                                   $return["type"] = "info";
                                   $return["msg"] = "Photo uploaded, however could update database. Please upload photo again";
                               }
                           } else {
                               $return["flag"] = false;
                               $return["title"] = "Something went wrong";
                               $return["type"] = "warning";
                               $return["msg"] = "Could not upload Document, please try again";
                           }
                       }
                    }
                }else{
                    $return["flag"] = false;
                    $return["title"] = "Invalid file";
                    $return["type"] = "warning";
                    $return["msg"] = "File must be less than 10MB in size with .jpg, .jpeg, or .pdf file extension";
                }
            }
        }

        else if( $process == "viewDocs")
        {
            $bizID = $_POST["bizID"];
            $inDocs = array();
            $query = "SELECT a.*,c.name,d.name AS typeDesc,s.format,m.username,DATE_FORMAT(a.dateCreated, \"%d %b %Y\") AS dateUploaded
            FROM bis_docs a
            LEFT	JOIN clients c ON a.ClientID = c.clientID
            LEFT JOIN sys_lookups d ON a.typeID = d.uid
            LEFT JOIN sys_documents s ON a.formatID = s.uid
            LEFT JOIN members m ON a.createID = m.member_id WHERE a.bizID = '$bizID'";
            $data = $db->query($query);
            foreach($data as $row){
                $inDocs[] = $row;
            }
            $return['notes'] = getPipeNotes($bizID);
            $return["docs"] = $inDocs;
            $return["reviews"] = getBizReview($bizID);
        }

        else if( $process == "updateStatus")
        {
            $memberID =$_POST['memberID'];
            $status =$_POST['status'];
            $userID =$_POST['updateID'];

            $query = "UPDATE members SET status = :status,update_id = :userID,date_updated = NOW() WHERE member_id = :memberID";
            $statement = $db->prepare($query);
            $statement->bindParam(':status',$status);
            $statement->bindParam(':userID',$userID);
            $statement->bindParam(':memberID',$memberID);
            $statement->execute();

            if($statement){
                $return["flag"] = true;
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] =  "Status Updated Successfully";

            }
            else{
                $return["flag"] = false;
                $return["title"] = "Oops!";
                $return["type"] = "error";
                $return["msg"] =  "There was an error updating user status, Please try again later";
            }
        }
        else if( $process == "updatePro")
        {
            $industry = $_POST['strIndustry'];
            $profession = $_POST['strProf'];
            $about = $_POST['strAboutMe'];
            $memberID =$_POST['memberID'];
            $subFamilyID =$_POST['strSubFamilyID'];
            //$relation =$_POST['intRelation'];
            //$subRelation =$_POST['intSubRelation'];
            //$phone =$_POST['strContact'];
            //$email =$_POST['strEmail'];

            // Check if the user has registered
            $Query = $db->prepare("SELECT profileID from profile where member_id = :memberID");
            $Query->bindParam(':memberID', $memberID);
            $Query->execute();
            if($Query->rowCount() > 0)
            {
                $Query = $db->prepare("UPDATE profile SET industry = :industry,profession = :profession,about = :about,date_updated = NOW() WHERE member_id = :memberID");
                $Query->bindParam(':memberID', $memberID);
                $Query->bindParam(':industry', $industry);
                $Query->bindParam(':profession', $profession);
                $Query->bindParam(':about', $about);

                $Query->execute();
                if($Query) {
                    $Query = $db->prepare("UPDATE member SET subFamilyID = :subFamilyID ,date_updated = NOW() WHERE member_id = :memberID");
                    $Query->bindParam(':subFamilyID', $subFamilyID);
                    $Query->bindParam(':memberID', $memberID);
                    $Query->execute();
                    if ($Query){
                        memberActivity($memberID,"Updated profile");
                        $return["msgCode"] = 0;
                        $return["msg"] = "Profile updated";
                    }

                }else{
                    $return["msgCode"] = 4;
                    $return["msg"] = "Error Updating Profile";
                }
            }
            else
            {
                // prepare sql and bind parameters
                $query = "INSERT INTO profile (member_id, profession, about, date_created,date_updated,industry)
                      VALUES(:memberID, :profession, :about, NOW(), NOW(),:industry)";
                $statement = $db->prepare($query);
                $statement->bindParam(':memberID',$memberID);
                $statement->bindParam(':industry',$industry);
                $statement->bindParam(':profession',$profession);
                $statement->bindParam(':about',$about);
                $statement->execute();
                //$statement->closeCursor();
                if($statement){

                    $return["msgCode"] = 0;
                    $return["msg"] = "Profile Created";

                }
                else{
                    $return["msgCode"] = 3;
                    $return["msg"] = "Error creating your profile";
                }

            }
        }

        else if( $process == "addPipelineNote")
        {
            $bizID = $_POST['bizID'];
            $comments = $_POST['comments'];
            $memberID = $_POST['user_id'];

            $Query = $db->prepare("INSERT INTO pipeline_notes (biz_id, user_id, date_created, comment) VALUES
                            (:bizID,:user_id,NOW(),:comments)");
            $Query->bindParam(':bizID', $bizID);
            $Query->bindParam(':comments', $comments);
            $Query->bindParam(':user_id', $memberID);
            $Query->execute();
            if ($Query){
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "New note added to file";
            }else{
                $return["title"] = "Oops!";
                $return["type"] = "error";
                $return["msg"] = "There was an error saving your note. Please try again";
            }

        }

        else if( $process == "viewNotes")
        {
            $bizID = $_POST['requestID'];
            $assignments = array();
            $notes = array();

            $query = "SELECT m.username,DATE_FORMAT(a.date_created, \" % d % M % Y\") AS date_created,a.comment
                        FROM pipeline_notes a
                        LEFT JOIN members m ON a.user_id = m.member_id where a.biz_id = $bizID ";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $notes[] = $row;
            }
            $return['notes'] = $notes;

        }

        else if( $process == "updatePassword")
        {
            $memberID = $_POST['memberID'];
            $updateID = $_POST['updateID'];
            $password = trim($_POST['password']);

            $salt = getSalt(10);
            $encryptPassword = md5($password);
            $hashedPassword = $encryptPassword . $salt;

            $Query = $db->prepare("UPDATE members SET createID = :updateID,date_updated = NOW(),
                      password = :password,salt = :salt WHERE member_id = :memberID");
            $Query->bindParam(':memberID', $memberID);
            $Query->bindParam(':updateID', $updateID);
            $Query->bindParam(':password', $hashedPassword);
            $Query->bindParam(':salt', $salt);
            $Query->execute();
            if ($Query){
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "Password has been updated";
            }else{
                $return["title"] = "Update Error";
                $return["type"] = "error";
                $return["msg"] = "There was an error updating password, Please try again later.";
            }
        }

        else if( $process == "checkSession")
        {
            $session = $_POST["session"];
            $memberID = $_POST["member_id"];
            $uType = $_POST["uType"];

            $return["session"] = IsSessionValid($memberID,$session,$uType);
        }
        else if( $process == "checkToken")
        {
            $token = $_POST["inToken"];

            $Query = "SELECT * FROM members WHERE uid = '$token'";
            $data = $db->query($Query);
            $row = $data->fetch(PDO::FETCH_ASSOC);
            if($row){
                $Results = ($row);
                $return["token"] = true;
                $return["email"] = $Results["email"];
                $return["outID"] = $Results["member_id"];
                $return["profile"] = $Results["profile"] == 1 ? true : false;
            }else {
                $return["token"] = false;
            }
        }

        else if( $process == "chkElement")
        {
            $inName = trim($_POST["inName"]);

            $Query = "SELECT PID from helpers WHERE PID = '$inName' LIMIT 1";
            $data = $db->query($Query);
            $sdata = $data->fetch();
            if($sdata)
            {
                $return["flag"] = true;
                $return["title"] = "Helper Exists";
                $return["type"] = "info";
                $return["msg"] = "ID provided is already on the records";
            }
            else
            {
                $return["flag"] = false;
            }
        }

        else if( $process == "getDash")
        {
            $query = "SELECT
                    (SELECT COUNT(*) FROM helpers WHERE status != 2) AS acHelpers,
                    (SELECT COUNT(*) FROM bisregister WHERE status = 102) AS acRequests,
                    (SELECT COUNT(*) FROM clients WHERE status != 2) AS acClients,
                    (SELECT COUNT(*) FROM bisregister WHERE status != 102) AS acBizRegister";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "addMeeting")
        {
            $isNew = $_POST['isNew'];
            $clientID = $_POST['clientID'];
            $clientName = $_POST['clientName'];
            $repID = $_POST['repID'];
            $meetingID = $_POST['meetingID'];
            $meetStart = $_POST['meetStart'];
            $meetEnd = $_POST['meetEnd'];
            $notes = $_POST['notes'];
            $memberID = $_POST['updateID'];

            $Query = $db->prepare("INSERT INTO appointments (clientID,repID,meetingType,meetingDate,endDate,notes,dateCreated,
                    dateUpdated,`status`,createID,updateID,clientName,isNew)
                    VALUES(:clientID, :repID, :meetingID, :meetStart, :meetEnd,:notes,NOW(),NOW(),127,:userID,:userID,:clientName,:isNew)");
            $Query->bindParam(':isNew', $isNew);
            $Query->bindParam(':clientID', $clientID);
            $Query->bindParam(':repID', $repID);
            $Query->bindParam(':meetingID', $meetingID);
            $Query->bindParam(':meetStart', $meetStart);
            $Query->bindParam(':meetEnd', $meetEnd);
            $Query->bindParam(':notes', $notes);
            $Query->bindParam(':userID', $memberID);
            $Query->bindParam(':clientName', $clientName);
            $Query->execute();
            if ($Query){
                $return["flag"] = "true";
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "New activity added";
            }else{
                $return["flag"] = "false";
                $return["title"] = "Oops!";
                $return["type"] = "error";
                $return["msg"] = "There was an error saving saving your meeting. Please try again";
            }

        }

        else if( $process == "updateMeeting")
        {
            $appointmentID = $_POST['appointmentID'];
            $clientID = $_POST['clientID'];
            $repID = $_POST['repID'];
            $meetingID = $_POST['meetingID'];
            $meetStart = $_POST['meetStart'];
            $meetEnd = $_POST['meetEnd'];
            $notes = $_POST['notes'];
            $statusID = $_POST['statusID'];
            $meetingOutcome = $_POST['meetingOutcome'];
            $memberID = $_POST['updateID'];

            $Query = $db->prepare("UPDATE appointments SET
            clientID = :clientID
            ,repID = :repID
            ,meetingType =:meetingID
            ,meetingDate = :meetStart
            ,endDate = :meetEnd
            ,notes = :notes
            ,dateUpdated = NOW()
            ,`status` = :statusID
            ,meetingOutcome = :meetingOutcome
            ,updateID = :userID
            WHERE appointID = :appointmentID");
            $Query->bindParam(':clientID', $clientID);
            $Query->bindParam(':repID', $repID);
            $Query->bindParam(':meetingID', $meetingID);
            $Query->bindParam(':meetStart', $meetStart);
            $Query->bindParam(':meetEnd', $meetEnd);
            $Query->bindParam(':notes', $notes);
            $Query->bindParam(':statusID', $statusID);
            $Query->bindParam(':meetingOutcome', $meetingOutcome);
            $Query->bindParam(':userID', $memberID);
            $Query->bindParam(':appointmentID', $appointmentID);
            $Query->execute();
            if ($Query){
                $return["flag"] = "true";
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "Appointment updated Successfully";
            }else{
                $return["flag"] = "false";
                $return["title"] = "Oops!";
                $return["type"] = "error";
                $return["msg"] = "There was an error updating the appointment meeting. Please try again";
            }

        }

        else if( $process == "getCalendar")
        {

            $query = "CALL spGetAllActivities();";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "getCalendarRep")
        {
            $repID = trim($_POST["repID"]);
            $query = "CALL spGetRepActivities($repID)";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "getLeave")
        {
            $query = "CALL spGetLeave()";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "updateLeave")
        {
            $leaveID = $_POST['leaveID'];
            $repID = $_POST['repID'];
            $managerID = $_POST['managerID'];
            $startDate = $_POST['startDate'];
            $endDate = $_POST['endDate'];
            $numDays = $_POST['numDays'];
            $leaveType = $_POST['leaveType'];
            $notes = $_POST['notes'];
            $memberID = $_POST['updateID'];
            $status = $_POST['status'];
            $managerNotes = $_POST['managerNotes'];
            $isUpdate = $_POST['isUpdate'];

            $query = "CALL spCreateLeave(:repID, :managerID, :startDate, :endDate,:numDays,:leaveType ,:notes,:userID,:isUpdate
            ,:status,:leaveID,:managerNotes)";
            $statement = $db->prepare($query);
            $statement->bindParam(':repID', $repID);
            $statement->bindParam(':managerID', $managerID);
            $statement->bindParam(':startDate', $startDate);
            $statement->bindParam(':endDate', $endDate);
            $statement->bindParam(':numDays', $numDays);
            $statement->bindParam(':leaveType', $leaveType);
            $statement->bindParam(':notes', $notes);
            $statement->bindParam(':userID', $memberID);
            $statement->bindParam(':isUpdate', $isUpdate);
            $statement->bindParam(':managerNotes', $managerNotes);
            $statement->bindParam(':status', $status);
            $statement->bindParam(':leaveID', $leaveID);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                echo $isUpdate;
                if($rs[0]["flag"] == "true" && $isUpdate == "0")
                {
                    if(SendLeaveRequest($rs[0]["mName"],$rs[0]["mEmail"],$rs[0]["sName"]))
                    {
                        $return[] = response(8);
                    }else {
                        $return[] = response(7);
                    }
                }
                if($rs[0]["flag"] == "true" && $isUpdate == "1")
                {
                    SendLeaveUpdate($rs[0]["mName"],$rs[0]["mEmail"],$rs[0]["sName"]);
                }

                
            }else{
                $return[] = response(0);
            }
        }

        

        else if( $process == "updateLookups")
        {
            $inID = $_POST['inID'];
            $inName = $_POST['inName'];
            $inAction = $_POST['inAction'];

            if($inAction == 0 || $inAction == 2|| $inAction == 4|| $inAction == 6) {
                $Query = $db->prepare("UPDATE sys_lookups SET name = :inName WHERE uid = :inID");
            }
            if($inAction == 1 || $inAction == 3 || $inAction == 5 || $inAction == 7) {
                $Query = $db->prepare("INSERT INTO sys_lookups(up_id, name)
                                      VALUES ('$inID','$inName')");
            }

            $Query->bindParam(':inName', $inName);
            $Query->bindParam(':inID', $inID);
            $Query->execute();
            if ($Query){
                $return["flag"] = "false";
                $return["title"] = "Done";
                $return["type"] = "success";
                $return["msg"] = "Entry has updated";
            }else{
                $return["flag"] = "true";
                $return["title"] = "Update Error";
                $return["type"] = "error";
                $return["msg"] = "There was an error updating name, Please try again later.";
            }
        }
    }
    echo json_encode($return);



