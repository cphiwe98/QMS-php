<?php
    //require_once('../defines.php');
require_once('../php/methods.php');
require_once('../php/database.php');
    $return = array();
    $sessionID = null;


    if (isset($_POST["process"]))   //Checks if process value exists
    {
        $process = $_POST["process"];
        //===========================================
        //========== System Notes ===================
        //===========================================

        if( $process == "addNote")
        {

            $Note = $_POST['Note'];
            $updateID = $_POST['updateID'];
            $RefID = $_POST['RefID'];
            $TypeID = $_POST['TypeID'];

            $Query = $db->prepare("CALL spCreateNote(:RefID,:TypeID,:Note,:updateID)");
            $Query->bindParam(':RefID', $RefID);
            $Query->bindParam(':updateID', $updateID);
            $Query->bindParam(':Note', $Note);
            $Query->bindParam(':TypeID', $TypeID);
            $Query->execute();
            $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];
            }else{
                $return[] = response(0);
            }

        }

        else if( $process == "getNotes")
        {
            $RefID = $_POST['RefID'];
            $TypeID = $_POST['TypeID'];
            $notes = array();
            $query = "CALL spGetNotes('$RefID','$TypeID')";
            $data = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);;
            foreach($data as $row){
                $return[] = $row;
            }
        }


        else if( $process == "getSysAudit")
        {
            $dateFrom = $_POST['dateFrom'];
            $dateTo = $_POST['dateTo'];
            $updateID = $_POST['updateBy'];
            $query = "CALL spGetAudit('$dateFrom','$dateTo','$updateID')";
            $data = $db->query($query);
            foreach($data as $row){
                $return[] = $row;
            }
        }
        
        else if( $process == "getAudit")
        {
            $Module = $_POST['Module'];
            $RefID = $_POST['RefID'];
            $query = "CALL spGetAudit('$Module','$RefID')";
            $data = $db->query($query);
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "getLookups")
                {
                    $inID = $_POST["inFamID"];
                    $query = "CALL spLookupsGet('$inID',1)";
                    $data = $db->query($query);
                    $return = array();
                    foreach($data as $row){
                        $return[] = $row;
                    }

                }

                else if( $process == "getSysFamLookups")
                        {
                            $inID = $_POST["inFamID"];
                            $query = "CALL spLookupsGet('$inID',2)";
                            $data = $db->query($query);
                            $return = array();
                            foreach($data as $row){
                                $return[] = $row;
                            }

                        }


        else if( $process == "getErrorLog")
        {
            $return[] = readErrorLog();
        }

        //===========================================
        //========== System Documents ===============
        //===========================================
        
        
        else if( $process == "uploadSysDoc")
        {
            $nRefID = trim($_POST["nRefID"]);
            $strSubRef = trim($_POST["strSubRef"]);
            $strReviewDate = trim($_POST["strReviewDate"]);
            $strModule = trim($_POST["strModule"]);
            $nAccess = trim($_POST["nAccess"]);
            $bDocAcknowledge = $_POST["bDocAcknowledge"];
            $nFormatID = trim($_POST["nFormatID"]); // Fixed typo in $_POST variable name
            $strDescription = trim($_POST["strDescription"]);
            $updateID = trim($_POST["updateID"]);

            if(!is_array($_FILES)) {
                $return[] = response(0);
                return;
            }

            // Check file type and size
            $allowedTypes = [
                "image/gif", "image/jpeg", "image/jpg", "image/pjpeg",
                "image/x-png", "image/png", "application/pdf", "application/csv",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel", "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ];

            if(!in_array($_FILES["file"]["type"], $allowedTypes) || 
               $_FILES["file"]["size"] >= 100000000) {
                $return[] = [
                    "flag" => false,
                    "title" => "Invalid file",
                    "type" => "warning", 
                    "msg" => "File must be less than 10MB. Note only picture, MS Word and Excel files are allowed"
                ];
                return;
            }

            if(!is_uploaded_file($_FILES['file']['tmp_name'])) {
                $return[] = response(0);
                return;
            }

            // Process file upload
            $sourcePath = $_FILES['file']['tmp_name'];
            $filename = $_FILES["file"]["name"];
            $extension = pathinfo($filename, PATHINFO_EXTENSION);
            $newfilename = uniqid() . "." . $extension;
            $targetPath = "../plugin/" . $newfilename;

            try {
                if(move_uploaded_file($sourcePath, $targetPath)) {
                    $query = "CALL spDocUpload(
                        :nRefID,
                        :strSubRef,:strReviewDate,:strModule,
                        :nAccess,:bDocAcknowledge,
                        :filename,:newfilename,
                        :nFormatID,:strDescription,
                        :updateID)";
                        
                    $statement = $db->prepare($query);
                    $statement->bindParam(':nRefID', $nRefID);
                    $statement->bindParam(':strSubRef', $strSubRef);
                    $statement->bindParam(':strReviewDate', $strReviewDate);
                    $statement->bindParam(':strModule', $strModule);
                    $statement->bindParam(':nAccess', $nAccess);
                    $statement->bindParam(':bDocAcknowledge', $bDocAcknowledge);
                    $statement->bindParam(':filename', $filename);
                    $statement->bindParam(':newfilename', $newfilename);
                    $statement->bindParam(':nFormatID', $nFormatID);
                    $statement->bindParam(':strDescription', $strDescription);
                    $statement->bindParam(':updateID', $updateID);
                    $statement->execute();

                    $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                    $return[] = $rs ? $rs[0] : response(0);
                } else {
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }
        }

        else if( $process == "uploadTravelDoc")
        {
            $nRefID = trim($_POST["nRefID"]);
            $strName = trim($_POST["strName"]);
            $nDocType = trim($_POST["nDocType"]);
            $nDocFormat = trim($_POST["nDocFormat"]);
            $strExpDate = trim($_POST["strExpDate"]);
            $strDescription = trim($_POST["strDescription"]);
            $updateID = trim($_POST["updateID"]);

            if(!is_array($_FILES)) {
                $return[] = response(0);
                return;
            }

            // Check file type and size
            $allowedTypes = [
                "image/gif", "image/jpeg", "image/jpg", "image/pjpeg",
                "image/x-png", "image/png", "application/pdf", "application/csv",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel", "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ];

            if(!in_array($_FILES["file"]["type"], $allowedTypes) || 
               $_FILES["file"]["size"] >= 100000000) {
                $return[] = [
                    "flag" => false,
                    "title" => "Invalid file",
                    "type" => "warning", 
                    "msg" => "File must be less than 10MB. Note only picture, MS Word and Excel files are allowed"
                ];
                return;
            }

            if(!is_uploaded_file($_FILES['file']['tmp_name'])) {
                $return[] = response(0);
                return;
            }

            // Process file upload
            $sourcePath = $_FILES['file']['tmp_name'];
            $filename = $_FILES["file"]["name"];
            $extension = pathinfo($filename, PATHINFO_EXTENSION);
            $newfilename = uniqid() . "." . $extension;
            $targetPath = "../docs/" . $newfilename;

            try {
                if(move_uploaded_file($sourcePath, $targetPath)) {
                    $query = "CALL spQuoteTravelDocs(
                        :nRefID,
                        :strName,:nDocType,:nDocFormat,
                        :strExpDate,
                        :filename,:newfilename,
                        :strDescription,
                        :updateID)";
                        
                    $statement = $db->prepare($query);
                    $statement->bindParam(':nRefID', $nRefID);
                    $statement->bindParam(':strName', $strName);
                    $statement->bindParam(':nDocType', $nDocType);
                    $statement->bindParam(':nDocFormat', $nDocFormat);
                    $statement->bindParam(':strExpDate', $strExpDate);
                    $statement->bindParam(':filename', $filename);
                    $statement->bindParam(':newfilename', $newfilename);
                    $statement->bindParam(':strDescription', $strDescription);
                    $statement->bindParam(':updateID', $updateID);
                    $statement->execute();

                    $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                    $return[] = $rs ? $rs[0] : response(0);
                } else {
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }
        }

        else if( $process == "uploadPageImage")
        {
            $RID = trim($_POST["RID"]);
            $imageType = trim($_POST["imageType"]);
            $updateID = trim($_POST["updateID"]);

            if(is_array($_FILES)) {
                if ((($_FILES["file"]["type"] == "image/gif")
                    || ($_FILES["file"]["type"] == "image/jpeg")
                    || ($_FILES["file"]["type"] == "image/jpg")
                    || ($_FILES["file"]["type"] == "image/pjpeg")
                    || ($_FILES["file"]["type"] == "image/x-png")
                    || ($_FILES["file"]["type"] == "image/png")
                    || ($_FILES["file"]["type"] == "application/pdf")
                    && ($_FILES["file"]["size"] < 100000000))) {
                    if (is_uploaded_file($_FILES['file']['tmp_name'])) {
                        $sourcePath = $_FILES['file']['tmp_name'];
                        $filename = $_FILES["file"]["name"];
                        $tmp = explode(".", $filename);
                        $extension = end($tmp);
                        $newfilename = uniqid().".".$extension;
                        $targetPath = "../content/" . $newfilename;
                        if (move_uploaded_file($sourcePath, $targetPath)) {
                            $query = "CALL spUploadImage(:RID,:inOriginalName,:inFleName,:inUpdateID,:imageType)";
                            $statement = $db->prepare($query);
                            $statement->bindParam(':RID',$RID);
                            $statement->bindParam(':inOriginalName',$filename);
                            $statement->bindParam(':inFleName',$newfilename);
                            $statement->bindParam(':imageType',$imageType);
                            $statement->bindParam(':inUpdateID',$updateID);
                            $statement->execute();
                            if ($statement) {
                                $return["flag"] = true;
                                $return["title"] = "Done";
                                $return["type"] = "success";
                                $return["msg"] = "Image uploaded successfully";
                            } else {
                                $return["flag"] = true;
                                $return["title"] = "Process Incomplete";
                                $return["type"] = "info";
                                $return["msg"] = "Could not upload Document, please try again";
                            }
                        }
                        else {
                            $return["flag"] = false;
                            $return["title"] = "Something went wrong";
                            $return["type"] = "warning";
                            $return["msg"] = "Could not upload Document, please try again";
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

        else if( $process == "getDocuments")
        {
            $refID = $_POST['refID'];
            $mod = $_POST['mod'];
            $updateID = $_POST['updateID'];
            $query = "CALL spDocGetDocuments('$refID','$mod','$updateID')";
            $data = $db->query($query);
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "getTravelDocs")
        {
            $refID = $_POST['refID'];
            $query = "CALL spQuoteGetDocs('$refID')";
            $data = $db->query($query);
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "delDocument")
        {
            $nDocID = $_POST['nDocID'];
            $strFilename = $_POST['strFilename'];
            $updateID = $_POST['updateID'];

            $Query = $db->prepare("CALL spDocDelete(:nDocID,:updateID)");
            $Query->bindParam(':nDocID', $nDocID);
            $Query->bindParam(':updateID', $updateID);
            $Query->execute();
            $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $nRet = $rs[0]["rt"];
                if($nRet == 1){
                    $file_path = "../plugin/" . $strFilename;

                    // Check if the file exists
                    if (file_exists($file_path)) {
                        // Attempt to delete the file
                        if (unlink($file_path)) {
                            $return["flag"] = true;
                            $return["title"] = "Deleted";
                            $return["type"] = "success";
                            $return["msg"] = "File deleted successfully.";

                        } else {
                            $return["flag"] = false;
                            $return["title"] = "Server : Something Went wrong";
                            $return["type"] = "danger";
                            $return["msg"] = "There was an error deleting the file";
                        }
                    } else {
                        $return["flag"] = false;
                            $return["title"] = "File not found";
                            $return["type"] = "danger";
                            $return["msg"] = "File selected does not exist on the system";
                    }
                }else
                {
                    $return["flag"] = false;
                            $return["title"] = "DB : Something Went wrong";
                            $return["type"] = "danger";
                            $return["msg"] = "There was an error updating document table";
                }

            }else{
                $return[] = response(0);
            }

           
        }
        //===========================================
        //========== System Function  ===============
        //===========================================

        else if( $process == "startLogin")
        {
            $strEmail = $_POST['strEmail'];
            $strPassword = $_POST['strPassword'];

            $Query = $db->prepare("CALL spAppLogin(:inEmail,:inPassword)");
            $Query->bindParam(':inEmail', $strEmail);
            $Query->bindParam(':inPassword', $strPassword);
            $Query->execute();
            $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];
            }else{
                $return[] = response(0);
            }
            
        }

        
        else if( $process == "startClientLogin")
        {
            $strEmail = $_POST['strEmail'];
            $inClientID = $_POST['clientId'];
                        
            $query = "SELECT * FROM business_users WHERE Email = '$strEmail' and  BizID = $inClientID ORDER BY name";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }

           // $Query = $db->prepare("CALL spClientAppLogin(:inClientId, :inEmail)");
           //  $Query->bindParam(':inClientId', $inClientID);
           // $Query->bindParam(':inEmail', $strEmail);
           
          //  $Query->execute();
          //  $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
          //  if ($rs){
         //       $return[] = $rs[0];
         //   }else{
         //       $return[] = response(0);
          //  }
            
        }
        else if( $process == "getBizUserByEmail1")
        {
           $inEmail = $_POST['strEmail'];

          // $stmt = $db->prepare("CALL spGetBizUserByEmail(?)");
           //$stmt->execute([$inEmail]);
//
          // $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
           //$stmt->closeCursor(); // important with procedures

          // foreach ($data as $row) {
          //     $return[] = $row;
         //  }

           
            $query = "SELECT * FROM business_users WHERE email = '$inEmail'";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }
        else if ($process == "getBizUserByEmail") {
    $inEmail = $_POST['strEmail'];

    $query = "SELECT * FROM business_users WHERE Email = :email";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $inEmail);
    $stmt->execute();

    $return = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($return);   
    exit;
}

        else if( $process == "clientLogin")
        {
            //try {
                $strEmail = $_POST['strEmail'];
                $strPassword = $_POST['strPassword'];

                $Query = $db->prepare("CALL spAppClientLogin(:inEmail,:inPassword)");
                $Query->bindParam(':inEmail', $strEmail);
                $Query->bindParam(':inPassword', $strPassword);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            // } catch (Throwable $th) {
            //     throw $th;
            // }
            
        }

        else if( $process == "logout")
        {
            $memID = $_POST['nRID'];

            $Query = $db->prepare("CALL spAppLogout(:memID)");
            $Query->bindParam(':memID', $memID);
            $Query->execute();
            $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = response(1);
            }else{
                $return[] = response(0);
            }

        }

        else if( $process == "lookups")
        {
            $inID = $_POST["inID"];
            $query = "SELECT * FROM sys_lookups WHERE FamID = '$inID' and isActive = 1 ORDER BY name";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "updateLookups")
        {
            $inID = trim($_POST["RID"]);
            $nFamRID = trim($_POST["nFamRID"]);
            $inName = trim($_POST["strLookup"]);
            $inStatus = trim($_POST["status"]);
            $updateID = trim($_POST["updateID"]);

            $query = "CALL spManageSysLookups(:inID,:nFamRID,:inName,:inStatus,:updateID)";
            $statement = $db->prepare($query);
            $statement->bindParam(':inID',$inID);
            $statement->bindParam(':nFamRID',$nFamRID);
            $statement->bindParam(':inName',$inName);
            $statement->bindParam(':inStatus',$inStatus);
            $statement->bindParam(':updateID',$updateID);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];
            }else{
                $return[] = response(0);
            }
        }

        else if( $process == "updateFamilyLookups")
        {
            $inID = $_POST["RID"];
            $inName = trim($_POST["strLookup"]);
            $updateID = $_POST["updateID"];
            $query = "CALL spManageSysFam(:inID,:inName,:updateID)";
            $statement = $db->prepare($query);
            $statement->bindParam(':inID',$inID);
            $statement->bindParam(':inName',$inName);
            $statement->bindParam(':updateID',$updateID);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];
            }else{
                $return[] = response(0);
            }
        }

        else if( $process == "checkSession")
        {

            try {
                $Session = $_POST["Token"];
                $UserID = $_POST["RID"];

                $Query = $db->prepare("CALL spCheckSession(:inSession,:inUserID)");
                $Query->bindParam(':inSession', $Session);
                $Query->bindParam(':inUserID', $UserID);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return["session"] = $rs[0];
                }else{
                    $return["session"] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "checkAccess")
        {

            try {
                $UserID = $_POST["RID"];

                $Query = $db->prepare("CALL spCheckSession(:inSession,:inUserID)");
                $Query->bindParam(':inSession', $Session);
                $Query->bindParam(':inUserID', $UserID);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return["session"] = $rs[0];
                }else{
                    $return["session"] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "updateStatus")
        {

            try {
                $status = $_POST["status"];
                $refID = $_POST["refID"];
                $mod = $_POST["mod"];
                $updateID = $_POST["updateID"];

                $Query = $db->prepare("CALL spUpdateStatus(:status,:refID,:mod,:updateID)");
                $Query->bindParam(':status', $status);
                $Query->bindParam(':refID', $refID);
                $Query->bindParam(':mod', $mod);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "getComboID")
        {
            $tblName = $_POST['cbDesc'];
            $colID = $_POST['cbInd'];
            $colName =$_POST['cbDesc1'];
            $whereCol =$_POST['whereCol'];
            $whereID = $_POST['whereID'];

            $query = "CALL sp_GetDataFromTable('$tblName', '$colID', '$colName', '$whereCol', '$whereID')";
            $data = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);;
            foreach($data as $row){
                $return[] = $row;
            }

        }
 
        
        else if( $process == "getCombo")
        {
            $tblName = $_POST['cbDesc'];
            $colID = $_POST['cbInd'];
            $colName =$_POST['cbDesc1'];

            $query = "CALL spComboBox('$colID','$colName','$tblName')";
            $data = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);;
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "updatePassword")
        {
            try {

                $strNewPassword = $_POST['strNewPassword'];
                $nType = $_POST['nType'];
                $clientID = $_POST['ClientRID'];
                $UpdatedBy = $_POST['AppUserRID'];

                $salt = getSalt(10); 

                $Query = $db->prepare("CALL spUpdatePassword
                        (:nClientID,
                        :nType,
                        :strPassword,
                        :nSalt,
                        :nUpdatedBy)");
                $Query->bindParam(':strPassword', $strNewPassword);
                $Query->bindParam(':nSalt', $salt);
                $Query->bindParam(':nType', $nType);
                $Query->bindParam(':nClientID', $clientID);
                $Query->bindParam(':nUpdatedBy', $UpdatedBy);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
            
        }

        else if( $process == "addRole")
        {
            $nIsAdmin = $_POST['nIsAdmin'];
            $nSystem = $_POST['nSystem'];
            $nAccess = $_POST['nAccess'];
            $nSubAccess = $_POST['nSubAccess'];
            $nIsActive = $_POST['nIsActive'];
            $nUserID = $_POST['nUserID'];
            $nUpdateID = $_POST['nUpdateID'];

            $Query = $db->prepare("CALL spRoleAdd(:nIsAdmin,
                            :nSystem,
                            :nUserID,
                            :nAccess,
                            :nSubAccess,
                            :nIsActive,
                            :nUpdateID)");
            $Query->bindParam(':nIsAdmin', $nIsAdmin);
            $Query->bindParam(':nSystem', $nSystem);
            $Query->bindParam(':nAccess', $nAccess);
            $Query->bindParam(':nSubAccess', $nSubAccess);
            $Query->bindParam(':nUserID', $nUserID);
            $Query->bindParam(':nIsActive', $nIsActive);
            $Query->bindParam(':nUpdateID', $nUpdateID);
            $Query->execute();
            $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];
            }else{
                $return[] = response(0);
            }

        }

        else if( $process == "getRole")
        {
            $nUserID = $_POST['nUserID'];
            $notes = array();
            $query = "CALL spRoleGet('$nUserID')";
            $data = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);;
            foreach($data as $row){
                $return[] = $row;
            }
        }
        //===========================================
        //========== Client Management ==============
        //===========================================

        else if( $process == "ClientSignUp")
        {
            $RID = $_POST['RID'];
            $inName = $_POST['Name'];
            $inContact = $_POST['Contact'];
            $inEmail =$_POST['Email'];
            $inAddress =$_POST['Address'];
            $inRep = $_POST['Representation'];
            $inCompany = $_POST['Company'];
            $inUpdateBy = $_POST['update_id'];

            $query = "CALL spUpdateClient(:inRID,:inName,:inContact,:inEmail,:inAddress,:inCompany,:inUpdateBy,:inRep)";
            $statement = $db->prepare($query);
            $statement->bindParam(':inRID', $RID);
            $statement->bindParam(':inName', $inName);
            $statement->bindParam(':inContact', $inContact);
            $statement->bindParam(':inEmail', $inEmail);
            $statement->bindParam(':inAddress', $inAddress);
            $statement->bindParam(':inCompany', $inCompany);
            $statement->bindParam(':inRep', $inRep);
            $statement->bindParam(':inUpdateBy', $inUpdateBy);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];

            }else{
                $return[] = response(0);
            }
        }

        else if( $process == "getAllClient")
        {
            $inID = $_POST["BizID"];
            $updateID = $_POST['updateID'];
            $query = "CALL spBusinessGetAll('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            $data->closeCursor();
            if ($inID > 0) {
                $query = "CALL spBusinessUsersGet('$inID')";
                $statement = $db->query($query);
                foreach($statement as $row){
                    $return["arrContacts"][] = $row;
                }   
            }
            
        }

        else if( $process == "getClient")
        {
            $inID = $_POST['inID'];
            $updateID = $_POST['updateID'];
            $query = "CALL spGetClient('$inID','$updateID')";
            $data = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);;
            foreach($data as $row){
                $return[] = $row;
            }
        }

        else if( $process == "getAllStaff")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spStaffGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }


        else if( $process == "registerClient")
        {
            $txtBizName =  $_POST['txtBizName'];
            $cbBizType = trim($_POST['cbBizType']);
            $txtAddress = trim($_POST['txtAddress']);
            $txtSuburb = trim($_POST['txtSuburb']);
            $cbProvince = $_POST['cbProvince'];
            $txtNotes = $_POST['txtNotes'];

            $txtfirstname = trim($_POST['txtfirstname']);
            $txtLastname = trim($_POST['txtLastname']);
            $txtContact = trim($_POST['txtContact']);
            $txtEmail = trim($_POST['txtEmail']);
            $txtJobTitle = trim($_POST['txtJobTitle']);
            $txtContactNotes = trim($_POST['txtContactNotes']);

            $ClientID =  $_POST['ClientID'];
            $updateID = $_POST['updateBy'];

            try {
                $query = "CALL spClientRegister(:ClientID
                                ,:txtBizName
                                ,:cbBizType
                                ,:txtAddress
                                ,:txtSuburb
                                ,:cbProvince
                                ,:txtNotes
                                ,:txtfirstname
                                ,:txtLastname
                                ,:txtContact
                                ,:txtEmail
                                ,:txtContactNotes
                                ,:updateID
                                ,:txtJobTitle)";
                $statement = $db->prepare($query);
                $statement->bindParam(':ClientID', $ClientID);
                $statement->bindParam(':txtBizName', $txtBizName);
                $statement->bindParam(':cbBizType', $cbBizType);
                $statement->bindParam(':txtAddress', $txtAddress);
                $statement->bindParam(':txtSuburb', $txtSuburb);
                $statement->bindParam(':cbProvince', $cbProvince);
                $statement->bindParam(':txtNotes', $txtNotes);
                $statement->bindParam(':txtfirstname', $txtfirstname);
                $statement->bindParam(':txtLastname', $txtLastname);
                $statement->bindParam(':txtContact', $txtContact);
                $statement->bindParam(':txtEmail', $txtEmail);
                $statement->bindParam(':txtJobTitle', $txtJobTitle);
                $statement->bindParam(':txtContactNotes', $txtContactNotes);
                $statement->bindParam(':updateID', $updateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    if ($updateID == -1) {
                        emailService('admin@dinarecouriers.co.za','Website form',generateEmailTemplate('Dinare Admin',
                        'A client has registered on the website, buiness name : '.$txtBizName));
                    }

                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "updateBusiness")
        {
            $txtBizName =  $_POST['txtBizName'];
            $cbBizType = trim($_POST['cbBizType']);
            $txtRegNo = trim($_POST['txtRegNo']);
            $txtVatNo = trim($_POST['txtVatNo']);
            $txtAddress = trim($_POST['txtAddress']);
            $txtSuburb = trim($_POST['txtSuburb']);
            $cbProvince = $_POST['cbProvince'];
            $txtNotes = $_POST['txtNotes'];
            $BizID =  $_POST['BizID'];
            $updateID = $_POST['updateBy'];

            try {
                $query = "CALL spUpdateBusiness(:BizID
                                ,:txtBizName
                                ,:cbBizType
                                ,:txtRegNo
                                ,:txtVatNo
                                ,:txtAddress
                                ,:txtSuburb
                                ,:cbProvince
                                ,:txtNotes
                                ,:updateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':BizID', $BizID);
                $statement->bindParam(':txtBizName', $txtBizName);
                $statement->bindParam(':cbBizType', $cbBizType);
                $statement->bindParam(':txtRegNo', $txtRegNo);
                $statement->bindParam(':txtVatNo', $txtVatNo);
                $statement->bindParam(':txtAddress', $txtAddress);
                $statement->bindParam(':txtSuburb', $txtSuburb);
                $statement->bindParam(':cbProvince', $cbProvince);
                $statement->bindParam(':txtNotes', $txtNotes);
                $statement->bindParam(':updateID', $updateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    // $bizID = $rs[0]["bizid"];
                    // foreach($sanitized_array as $types){
                    //     $query = "CALL spBusinessParcelInsert('$bizID','$types')";
                    //     $db->query($query);
                    // }

                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "updateBusinessContact")
        {
            $nClientID = $_POST['nClientID'];
            $txtContactName =  $_POST['txtContactName'];
            $txtContactLastname = trim($_POST['txtContactLastname']);
            $txtContactNumber = trim($_POST['txtContactNumber']);
            $txtContactEmail = trim($_POST['txtContactEmail']);
            $txtBldngName = $_POST['txtBldngName'];
            $txtAddress = $_POST['txtAddress'];
            $txtSuburb =  $_POST['txtSuburb'];
            $cbCity = $_POST['cbCity'];
            $txtPostal = $_POST['txtPostal'];
            $cbProvince = $_POST['cbProvince'];
            $cbCountry = $_POST['cbCountry'];
            $chkStatus = $_POST['chkStatus'];
            $BizID = $_POST['BizID'];

            try {
                $query = "CALL spBizContactUpsert(
                                 :nClientID
                                ,:BizID
                                ,:txtContactName
                                ,:txtContactLastname
                                ,:txtContactNumber
                                ,:txtContactEmail
                                ,:txtBldngName
                                ,:txtAddress
                                ,:txtSuburb
                                ,:cbCity
                                ,:txtPostal
                                ,:cbProvince
                                ,:cbCountry
                                ,:chkStatus)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nClientID', $nClientID);
                $statement->bindParam(':BizID', $BizID);
                $statement->bindParam(':txtContactName', $txtContactName);
                $statement->bindParam(':txtContactLastname', $txtContactLastname);
                $statement->bindParam(':txtContactNumber', $txtContactNumber);
                $statement->bindParam(':txtContactEmail', $txtContactEmail);
                $statement->bindParam(':txtBldngName', $txtBldngName);
                $statement->bindParam(':txtAddress', $txtAddress);
                $statement->bindParam(':txtSuburb', $txtSuburb);
                $statement->bindParam(':cbCity', $cbCity);
                $statement->bindParam(':txtPostal', $txtPostal);
                $statement->bindParam(':cbProvince', $cbProvince);
                $statement->bindParam(':cbCountry', $cbCountry);
                $statement->bindParam(':chkStatus', $chkStatus);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getBusinessContact")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spBusinessContactGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }


        else if( $process == "registerStaff")
        {
            $strFirstname = $_POST['strFirstname'];
            $strSurname = $_POST['strSurname'];
            $nGender =$_POST['nGender'];
            $nRace =$_POST['nRace'];
            $nInstitution =$_POST['nInstitution'];
            $nRole =$_POST['nRole'];
            $nManager =$_POST['nManager'];
            $strPID = $_POST['strPID'];
            $strContact =$_POST['strContact'];
            $strEmail = $_POST['strEmail'];
            $nProvince = $_POST['nProvince'];
            $strAddress = $_POST['strAddress'];
            $strNotes = $_POST['strNotes'];
            $nClientID = $_POST['nClientID'];
            $nUpdateBy = $_POST['nUpdateBy'];

            $query = "CALL spStaffUpdate(:nClientID,:strFirstname,
            :strSurname,:nGender,
            :nRace,:nInstitution,
            :nRole,:strPID,
            :strContact,:strEmail,
            :nProvince,:strAddress,
            :strNotes,:nUpdateBy,:nManager)";
            $statement = $db->prepare($query);
            $statement->bindParam(':strFirstname', $strFirstname);
            $statement->bindParam(':strSurname', $strSurname);
            $statement->bindParam(':nGender', $nGender);
            $statement->bindParam(':nRace', $nRace);
            $statement->bindParam(':nInstitution', $nInstitution);
            $statement->bindParam(':nRole', $nRole);
            $statement->bindParam(':nManager', $nManager);
            $statement->bindParam(':strPID', $strPID);
            $statement->bindParam(':strContact', $strContact);
            $statement->bindParam(':strEmail', $strEmail);
            $statement->bindParam(':nProvince', $nProvince);
            $statement->bindParam(':strAddress', $strAddress);
            $statement->bindParam(':strNotes', $strNotes);
            
            $statement->bindParam(':nClientID', $nClientID);
            $statement->bindParam(':nUpdateBy', $nUpdateBy);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];

            }else{
                $return[] = response(0);
            }
        }
        //

        else if( $process == "updateClient")
        {
            $ClientID = $_POST['ClientID'];
            $txtfirstname = $_POST['txtfirstname'];
            $txtLastname = $_POST['txtLastname'];
            $txtContact =$_POST['txtContact'];
            $txtEmail =$_POST['txtEmail'];
            $txtContactNotes = $_POST['txtContactNotes'];
            $txtJobTitle = $_POST['txtJobTitle'];
            $isActive = $_POST['isActive'];
            $BizID = $_POST['BizID'];
            $updateBy = $_POST['updateBy'];

            $query = "CALL spBusinessContactUpdate
            (:ClientID
            ,:txtfirstname
            ,:txtLastname
            ,:txtContact
            ,:txtEmail
            ,:txtContactNotes
            ,:inUpdateBy
            ,:txtJobTitle,:isActive,:BizID)";
            $statement = $db->prepare($query);
            $statement->bindParam(':ClientID', $ClientID);
            $statement->bindParam(':txtfirstname', $txtfirstname);
            $statement->bindParam(':txtLastname', $txtLastname);
            $statement->bindParam(':txtContact', $txtContact);
            $statement->bindParam(':txtEmail', $txtEmail);
            $statement->bindParam(':txtJobTitle', $txtJobTitle);
            $statement->bindParam(':isActive', $isActive);
            $statement->bindParam(':txtContactNotes', $txtContactNotes);
            $statement->bindParam(':inUpdateBy', $inUpdateBy);
            $statement->bindParam(':BizID', $BizID);
            $statement->execute();
            $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
            if ($rs){
                $return[] = $rs[0];

            }else{
                $return[] = response(0);
            }
        }



        else if( $process == "sendNewQuote")
        {
            $LinkID = $_POST["LinkID"];
            $strToName = $_POST["strToName"];
            $strToEmail = $_POST["strToEmail"];
            $strSubject = $_POST["strSubject"];
            $updateID = $_POST["updateID"];
            $strSender = 'BestOfRine Sales';
            $heading = "Quotation";
            //$echo = "Quotation has been sent to  " . $strToEmail;
            $strMessage = sendQuote($strToName, $LinkID);
            if(sendEmail($heading,$strToName,$strToEmail, $strSubject,$strMessage)){
                $inType = 1;
                $inStatus = 1;
                $Query = $db->prepare("CALL spMsgOutgoing(
                    :inType
                    ,:inReceiver
                    ,:inSender
                    ,:inSubject
                    ,:inMessage
                    ,:inStatus
                    ,:updateID)");
                $Query->bindParam(':inType', $inType);
                $Query->bindParam(':inReceiver', $strToEmail);
                $Query->bindParam(':inSender', $strSender);
                $Query->bindParam(':inSubject', $strSubject);
                $Query->bindParam(':inMessage', $strMessage);
                $Query->bindParam(':inStatus', $inStatus);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();

                $return = [
                    "flag" => "true", 
                    "type" => "success",
                    "title" => "Quote Sent",
                    "msg" => "Quotation has been sent to  " . $strToEmail
                ];
                } 
                else {
                        $return = [
                            "flag" => "false",
                            "type" => "info", 
                            "title" => "Quotion sending",
                            "msg" => "There was an error sending quotation to " . $strToEmail
                        ];
                    }

        }

        else if( $process == "allocateParcel")
        {

            try {
                    $DriverID = $_POST["DriverID"];
                    $ParcelID = $_POST["ParcelID"];
                    $dDeliveryDate = $_POST["dDeliveryDate"];
                    $strWaybill = $_POST["strWaybill"];
                    $Notes = $_POST["Notes"];
                    $updateID = $_POST["updateID"];

                    $Query = $db->prepare("CALL spParcelAction(:ParcelID,
                    :DriverID,:Notes,:updateID,:strWaybill,:dDeliveryDate)");
                    $Query->bindParam(':DriverID', $DriverID);
                    $Query->bindParam(':ParcelID', $ParcelID);
                    $Query->bindParam(':Notes', $Notes);
                    $Query->bindParam(':updateID', $updateID);
                    $Query->bindParam(':strWaybill', $strWaybill);
                    $Query->bindParam(':dDeliveryDate', $dDeliveryDate);
                    $Query->execute();
                    $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "captureParcelPOD")
        {

            try {
                    $nPIN = $_POST["nPIN"];
                    $nParcelID = $_POST["nParcelID"];
                    $nRcpType = $_POST["nRcpType"];
                    $strRcpName = $_POST["strRcpName"];
                    $strSignature = $_POST["strSignature"];
                    $strNotes = $_POST["strNotes"];
                    $nUpdateID = $_POST["nUpdateID"];

                    $Query = $db->prepare("CALL spBusinessParcelPod
                    (:nPIN,
                    :nParcelID,
                    :nRcpType,
                    :strRcpName,
                    :strSignature,
                    :strNotes,
                    :nUpdateID)");
                    $Query->bindParam(':nPIN', $nPIN);
                    $Query->bindParam(':nParcelID', $nParcelID);
                    $Query->bindParam(':nRcpType', $nRcpType);
                    $Query->bindParam(':strRcpName', $strRcpName);
                    $Query->bindParam(':strSignature', $strSignature);
                    $Query->bindParam(':strNotes', $strNotes);
                    $Query->bindParam(':nUpdateID', $nUpdateID);
                    $Query->execute();
                    $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "getParcelPOD")
        {
            $inID = $_POST["nParcelID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spBusinessParcelPodGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "getParcelAccount")
        {
            $inID = $_POST["ParcelID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spParcelAccountGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updatePayment")
        {

            try {
                $nPayID = $_POST["nPayID"];
                $InvoiceID = $_POST["InvoiceID"];
                $nAmount = $_POST["nAmount"];
                $strNotes = $_POST["strNotes"];
                $updateID = $_POST["updateID"];

                $Query = $db->prepare("CALL spInvoicePayment
                (:nPayID,
                :InvoiceID,
                :nAmount,
                :strNotes,
                :updateID)");
                $Query->bindParam(':nPayID', $nPayID);
                $Query->bindParam(':InvoiceID', $InvoiceID);
                $Query->bindParam(':nAmount', $nAmount);
                $Query->bindParam(':strNotes', $strNotes);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        else if( $process == "invoiceStatus")
        {

            try {
                $InvoiceID = $_POST["InvoiceID"];
                $nStatusID = $_POST["nStatusID"];
                $updateID = $_POST["updateID"];

                $Query = $db->prepare("CALL spInvoiceStatus(:InvoiceID,:nStatusID,:updateID)");
                $Query->bindParam(':InvoiceID', $InvoiceID);
                $Query->bindParam(':nStatusID', $nStatusID);
                $Query->bindParam(':updateID', $updateID);
                $Query->execute();
                $rs = $Query->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];
                }else{
                    $return[] = response(0);
                }

            } catch (Throwable $th) {
                throw $th;
            }
        }

        //========== Request Management ==============
        else if( $process == "saveRequest")
        {
            $nRefID = $_POST['nRefID'];
            $nBizID = $_POST['nBizID'];
            $strFullName =  $_POST['strFullName'];
            $strPhone = trim($_POST['strPhone']);
            $strDepartment = trim($_POST['strDepartment']);
            $strEmail = trim($_POST['strEmail']);
            $strRequestType = trim($_POST['strRequestType']);
            $strPriority = trim($_POST['strPriority']);
            $strDescription = trim($_POST['strDescription']);
            $strErrorMessage = trim($_POST['strErrorMessage']);
            $strSteps = trim($_POST['strSteps']);
            $nStatusID = trim($_POST['nStatusID']);
            $nUpdateID = $_POST['updateID'];

            // if(!is_array($_FILES)) {
            //     $return[] = response(0);
            //     return;
            // }

            // Check file type and size
            $allowedTypes = [
                "image/gif", "image/jpeg", "image/jpg", "image/pjpeg",
                "image/x-png", "image/png", "application/pdf", "application/csv",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel", "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ];

            // if(!in_array($_FILES["file"]["type"], $allowedTypes) || 
            //    $_FILES["file"]["size"] >= 100000000) {
            //     $return[] = [
            //         "flag" => false,
            //         "title" => "Invalid file",
            //         "type" => "warning", 
            //         "msg" => "File must be less than 10MB. Note only picture, MS Word and Excel files are allowed"
            //     ];
            //     return;
            // }

            $filename = "";
            $sourcePath = "";
            $targetPath = "";
            $newfilename = "";

            if(isset($_FILES['file'])) {
                $sourcePath = $_FILES['file']['tmp_name'];
                $filename = $_FILES["file"]["name"];
                $extension = pathinfo($filename, PATHINFO_EXTENSION);
                $newfilename = uniqid() . "." . $extension;
                $targetPath = "../docs/" . $newfilename;

                move_uploaded_file($sourcePath, $targetPath);
            }

            // Process file upload

            try {
                $query = "CALL spRequestUpsert(
                                :nRefID
                                ,:nBizID
                                ,:strFullName
                                ,:strPhone
                                ,:strEmail
                                ,:strDepartment
                                ,:strRequestType
                                ,:strPriority
                                ,:strDescription
                                ,:strErrorMessage
                                ,:strSteps
                                ,:inFileName
                                ,:inOriginalFilename
                                ,:nStatusID
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRefID', $nRefID);
                $statement->bindParam(':nBizID', $nBizID);
                $statement->bindParam(':strFullName', $strFullName);
                $statement->bindParam(':strPhone', $strPhone);
                $statement->bindParam(':strDepartment', $strDepartment);
                $statement->bindParam(':strEmail', $strEmail);
                $statement->bindParam(':strRequestType', $strRequestType);
                $statement->bindParam(':strPriority', $strPriority);
                $statement->bindParam(':strDescription', $strDescription);
                $statement->bindParam(':strErrorMessage', $strErrorMessage);
                $statement->bindParam(':strSteps', $strSteps);
                $statement->bindParam(':inFileName', $newfilename);
                $statement->bindParam(':inOriginalFilename', $filename);
                $statement->bindParam(':nStatusID', $nStatusID);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }
        }
          else if( $process == "getAllRequests")
        {
            $query = "CALL spGetAllRequests";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "getRequests")
        {
            $inID = $_POST["inID"];
            $inBizID = $_POST["inBizID"];
            $inEngID = $_POST["inEngID"];
            $query = "CALL spRequestGet('$inID','$inBizID','$inEngID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }
         else if( $process == "getClientRequests")
        {            
            $inBizID = $_POST["inBizID"];
            //$query = "CALL spRequestGetByClient('$inBizID')";
            $query = "select *, (SELECT Name from sys_lookups where RID = requests.ReqtypeID) as RequestType from requests where BizRID = '$inBizID'";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "getClients")
        {
            $query = "SELECT * FROM vwbusinessall";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }
         else if( $process == "getAllProvinces")
        {
            $query = "SELECT * FROM `sys_lookups` where FamID=1";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }            
        }
        else if( $process == "getClientUsers")
        {
            $query = "SELECT *, (select Name from business where RID = `business_users`.BizID) as ClientName FROM `business_users` where isActive=1";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }            
        }
        else if ($process == "getLookupByID1") {
             $nRID = $_POST['nRID'];
             $query = "SELECT Name FROM sys_lookups WHERE RID = :rid LIMIT 1";
             $stmt = $db->prepare($query);
             $stmt->execute([':rid' => $nRID]);
             $row = $stmt->fetch(PDO::FETCH_ASSOC);

             if ($row) {
                $return = $row['Name']; // just the name string
             } else {
                $return = null; // or some error handling
             }
        }

        else if ($process == "getLookupByID") {
             $nRID = $_POST['nRID'];
             
             $query = "SELECT Name FROM sys_lookups WHERE RID = '$nRID'";
             $data = $db->query($query);
             $return = array();
             foreach($data as $row){
                $return[] = $row;
             }
        }


        else if( $process == "updateDepot")
        {
            $txtDepotName =  $_POST['txtDepotName'];
            $nProvince = trim($_POST['nProvince']);
            $strAddress = trim($_POST['strAddress']);
            $strNotes = $_POST['strNotes'];
            $nRID =  $_POST['nRID'];
            $nUpdateID = $_POST['nUpdateID'];

            try {
                $query = "CALL spDepotUpsert(:nRID
                                ,:txtDepotName
                                ,:nProvince
                                ,:strAddress
                                ,:strNotes
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':txtDepotName', $txtDepotName);
                $statement->bindParam(':nProvince', $nProvince);
                $statement->bindParam(':strAddress', $strAddress);
                $statement->bindParam(':strNotes', $strNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getDepot")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spDepotGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updatePrice")
        {
            $nRID =  $_POST['nRID'];
            $txtChargeName =  $_POST['txtChargeName'];
            $txtChargeAmount = $_POST['txtChargeAmount'];
            $cbPriceType = $_POST['cbPriceType'];
            $txtChargeNotes = $_POST['txtChargeNotes'];
            $nUpdateID = $_POST['nUpdateID'];

            try {
                $query = "CALL spPriceUpsert(:nRID
                                ,:txtChargeName
                                ,:txtChargeAmount
                                ,:cbPriceType
                                ,:txtChargeNotes
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':txtChargeName', $txtChargeName);
                $statement->bindParam(':txtChargeAmount', $txtChargeAmount);
                $statement->bindParam(':cbPriceType', $cbPriceType);
                $statement->bindParam(':txtChargeNotes', $txtChargeNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getPrice")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spPriceGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "getRates")
        {
            $provID = $_POST["provID"];
            $cityID = $_POST["cityID"];
            $query = "CALL spLocationGetPrice('$provID','$cityID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updateLocation")
        {
            $nLocProvince =  $_POST['nLocProvince'];
            $nLocCity = $_POST['nLocCity'];
            $nLocDepot = $_POST['nLocDepot'];
            $ntxtRate = $_POST['ntxtRate'];
            $ntxtRateAfter = $_POST['ntxtRateAfter'];
            $nLocRisk = $_POST['nLocRisk'];
            $strNotes = $_POST['strNotes'];
            $nRID =  $_POST['nRID'];
            $nUpdateID = $_POST['nUpdateID'];

            try {
                $query = "CALL spLocationUpsert(:nRID
                                ,:nLocProvince
                                ,:nLocCity
                                ,:nLocDepot
                                ,:ntxtRate
                                ,:ntxtRateAfter
                                ,:nLocRisk
                                ,:strNotes
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':nLocProvince', $nLocProvince);
                $statement->bindParam(':nLocCity', $nLocCity);
                $statement->bindParam(':nLocDepot', $nLocDepot);
                $statement->bindParam(':ntxtRate', $ntxtRate);
                $statement->bindParam(':ntxtRateAfter', $ntxtRateAfter);
                $statement->bindParam(':nLocRisk', $nLocRisk);
                $statement->bindParam(':strNotes', $strNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getLocation")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spLocationGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updateSupplier")
        {
            $SupplierID =  $_POST['SupplierID'];
            $cbType =  $_POST['cbType'];
            $txtSupplierName =  $_POST['txtSupplierName'];
            $txtSupAccNum = $_POST['txtSupAccNum'];
            $txtContactName = $_POST['txtContactName'];
            $txtContactNumber = $_POST['txtContactNumber'];
            $txtContactEmail = $_POST['txtContactEmail'];
            $txtAddress = $_POST['txtAddress'];
            $cbProvince = $_POST['cbProvince'];
            $cbCity = $_POST['cbCity'];
            $txtNotes = $_POST['txtNotes'];
            $nUpdateID = $_POST['nUpdatedBy'];

            try {
                $query = "CALL spSupplierUpsert(:SupplierID
                            ,:cbType
                            ,:txtSupplierName
                            ,:txtSupAccNum
                            ,:txtContactName
                            ,:txtContactNumber
                            ,:txtContactEmail
                            ,:txtAddress
                            ,:cbProvince
                            ,:cbCity
                            ,:txtNotes
                            ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':SupplierID', $SupplierID);
                $statement->bindParam(':cbType', $cbType);
                $statement->bindParam(':txtSupplierName', $txtSupplierName);
                $statement->bindParam(':txtSupAccNum', $txtSupAccNum);
                $statement->bindParam(':txtContactName', $txtContactName);
                $statement->bindParam(':txtContactNumber', $txtContactNumber);
                $statement->bindParam(':txtContactEmail', $txtContactEmail);
                $statement->bindParam(':txtAddress', $txtAddress);
                $statement->bindParam(':cbProvince', $cbProvince);
                $statement->bindParam(':cbCity', $cbCity);
                $statement->bindParam(':txtNotes', $txtNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getSupplier")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spSupplierGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updateExpense")
        {
            $ExpID =  $_POST['ExpID'];
            $SupID =  $_POST['SupID'];
            $txtInvNum = trim($_POST['txtInvNum']);
            $cbExpenseCode = trim($_POST['cbExpenseCode']);
            $txtInvAmt = $_POST['txtInvAmt'];
            $txtDiscountAmt =  $_POST['txtDiscountAmt'];
            $txtInvDate =  $_POST['txtInvDate'];
            $txtInvDueDate = trim($_POST['txtInvDueDate']);
            $cbStaff = trim($_POST['cbStaff']);
            $txtExpenseNotes = $_POST['txtExpenseNotes'];
            $nUpdateID = $_POST['updateID'];

            try {
                $query = "CALL spExpenseUpsert(:ExpID
                                ,:SupID
                                ,:txtInvNum
                                ,:cbExpenseCode
                                ,:txtInvAmt
                                ,:txtDiscountAmt
                                ,:txtInvDate
                                ,:txtInvDueDate
                                ,:cbStaff
                                ,:txtExpenseNotes
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':ExpID', $ExpID);
                $statement->bindParam(':SupID', $SupID);
                $statement->bindParam(':txtInvNum', $txtInvNum);
                $statement->bindParam(':cbExpenseCode', $cbExpenseCode);
                $statement->bindParam(':txtInvAmt', $txtInvAmt);
                $statement->bindParam(':txtDiscountAmt', $txtDiscountAmt);
                $statement->bindParam(':txtInvDate', $txtInvDate);
                $statement->bindParam(':txtInvDueDate', $txtInvDueDate);
                $statement->bindParam(':cbStaff', $cbStaff);
                $statement->bindParam(':txtExpenseNotes', $txtExpenseNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getExpense")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spExpenseGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "updateAccess")
        {
            $nRID =  $_POST['RID'];
            $nRoleID = $_POST['nRoleID'];
            $nModule = $_POST['nModule'];
            $nSubModule =  $_POST['nSubModule'];
            $strURL =  $_POST['strURL'];
            $strIcon =  $_POST['strIcon'];
            $strNotes = $_POST['strNotes'];
            $status = $_POST['status'];
            $nUpdateID = $_POST['updateID'];

            try {
                $query = "CALL spModuleUpsert(:nRID
                                ,:nRoleID
                                ,:nModule
                                ,:nSubModule
                                ,:strURL
                                ,:strIcon
                                ,:strNotes
                                ,:status
                                ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':nRoleID', $nRoleID);
                $statement->bindParam(':nModule', $nModule);
                $statement->bindParam(':nSubModule', $nSubModule);
                $statement->bindParam(':strURL', $strURL);
                $statement->bindParam(':strIcon', $strIcon);
                $statement->bindParam(':strNotes', $strNotes);
                $statement->bindParam(':status', $status);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getAccess")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spModuleGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }
            
        }

        else if( $process == "getAccessMenu")
        {
            
            $return = [];
            $nIsAdmin = $_POST["nIsAdmin"];
            $userID = $_POST["userID"];
            // Call the stored procedure
            $stmt = $db->prepare("CALL spMenuAccess('$userID','$nIsAdmin')"); // Assuming '12' is the proper parameter
            $stmt->execute();
            $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

            if (!$data) {
                return []; // Return an empty array if no data is retrieved
            }

            // Group data by ModID
            $modules = [];
            foreach ($data as $row) {
                $modID = $row['Module'];
                if (!isset($modules[$modID])) {
                    // Initialize module structure
                    $modules[$modID] = [
                        "moduleName" => $row["ModuleName"],
                        "iconClass" => $row["ModuleIcon"],
                        "subModules" => []
                    ];
                }

                // Add submodule if exists
                if (!empty($row["SubModuleName"])) {
                    $modules[$modID]["subModules"][] = [
                        "name" => $row["SubModuleName"],
                        "url" => $row["SubModuleUrl"],
                        "iconClass" => $row["SubModuleIcon"]
                    ];
                }
            }

            // Convert modules to the required format
            foreach ($modules as $module) {
                $return[] = $module;
            }
        }

        else if( $process == "processTowns")
        {
            $SubmissionStatus = false;
            $updateID = trim($_POST["updateID"]);
            // Allowed mime types
            $csvMimes = array('text/x-comma-separated-values', 'text/comma-separated-values', 'application/octet-stream', 'application/vnd.ms-excel', 'application/x-csv', 'text/x-csv', 'text/csv', 'application/csv', 'application/excel', 'application/vnd.msexcel', 'text/plain');
            
            $nClientCount = 0;
            $nProductCount = 0;
            // Validate whether selected file is a CSV file
            if(!empty($_FILES['file']['name']) && in_array($_FILES['file']['type'], $csvMimes)){
                $inFilename = $_FILES['file']['name'];
                // If the file is uploaded
                if(is_uploaded_file($_FILES['file']['tmp_name'])){ 
                    
                    // Open uploaded CSV file with read-only mode
                    $csvFile = fopen($_FILES['file']['tmp_name'], 'r');
                    
                    try {
                         // Skip the first line
                        fgetcsv($csvFile);
                        ini_set('max_execution_time', 600); //300 seconds = 5 minutes
                        // Parse data from CSV file line by line
                        while(($line = fgetcsv($csvFile)) !== FALSE){
                            // Get row data
                            $City   = $line[0];
                            $BasePrice  = $line[1];
                            $PricePerKg  = $line[2];
                            $Province  = $line[3];
                            
                            // Check whether member already exists in the database with the same email
                            $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                            $query = "CALL spCityPriceUpload(
                                            '$City',
                                            '$BasePrice',
                                            '$PricePerKg',
                                            '$Province'
                                        )";
                            $rs = $db->query($query)->fetchAll(PDO::FETCH_ASSOC);
                        }
                        
                        
                    } catch (exception $e) {
                        //echo($e->getMessage()); 
                        $return[0]["flag"] = false;
                        $return[0]["type"] = "warning";
                        $return[0]["title"] = "Error";
                        $return[0]["msg"] = $e->getMessage();
                    }
                   
                }else{
                    $return[] = response(4);
                }
            }else{
                $return[] = response(6);
            }
        }

        else if ($process == "getOrderStats") {
            $nRID = $_POST['nBizID'];
            $nLevel = 0;
            try {
                $query = "CALL sp_stOrders(:nRID, :inLevel)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID, PDO::PARAM_INT);
                $statement->bindParam(':inLevel', $nLevel, PDO::PARAM_INT);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                
                $return["series"] = $rs;
        
                if ($rs) {
                    $statement->closeCursor();
                    $nLevel = 1;
                    $strMain = $rs[0]["name"];

                    $return["drilldown"]["name"] = $strMain;
                    $return["drilldown"]["id"] = $strMain;
                    $inParcelID = $rs[0]["RID"];
                    $query = "CALL sp_stOrders(:inParcelID, :inLevel)";
                    $statement1 = $db->prepare($query);
                    $statement1->bindParam(':inParcelID', $inParcelID, PDO::PARAM_INT);
                    $statement1->bindParam(':inLevel', $nLevel, PDO::PARAM_INT);
                    $statement1->execute();
                    $rs1 = $statement1->fetchAll(PDO::FETCH_ASSOC);
                    if ($rs1) {
                        $return["drilldown"]["data"][] = $rs1[0]["name"];
                        $return["drilldown"]["data"][] = $rs1[0]["y"];
                    }
                    $statement1->closeCursor();
                } else {
                    $return["error"] = response(0);
                }
            } catch (Exception $e) {
                $return["exception"] = $e->getMessage();
            }
        }
        
        else if ($process == "getPieOrderStats") {
            $nRID = $_POST['nBizID'];
            $nLevel = 2;
            try {
                $query = "CALL sp_stOrders(:nRID, :inLevel)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID, PDO::PARAM_INT);
                $statement->bindParam(':inLevel', $nLevel, PDO::PARAM_INT);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                
                $return["series"] = $rs;
        
                if ($rs) {
                    $statement->closeCursor();
                    $nLevel = 3;
                    $strMain = $rs[0]["name"];

                    $return["drilldown"]["name"] = $strMain;
                    $return["drilldown"]["id"] = $strMain;
                    $inParcelID = $rs[0]["RID"];
                    $query = "CALL sp_stOrders(:inParcelID, :inLevel)";
                    $statement1 = $db->prepare($query);
                    $statement1->bindParam(':inParcelID', $inParcelID, PDO::PARAM_INT);
                    $statement1->bindParam(':inLevel', $nLevel, PDO::PARAM_INT);
                    $statement1->execute();
                    $rs1 = $statement1->fetchAll(PDO::FETCH_ASSOC);
                    if ($rs1) {
                        $return["drilldown"]["data"][] = $rs1[0]["name"];
                        $return["drilldown"]["data"][] = $rs1[0]["y"];
                    }
                    $statement1->closeCursor();
                } else {
                    $return["error"] = response(0);
                }
            } catch (Exception $e) {
                $return["exception"] = $e->getMessage();
            }
        }

    // Facility management
        else if( $process == "updateFacility")
        {
            $FacilityID =  $_POST['FacilityID'];
            $cbType =  $_POST['cbType'];
            $txtFacilityName =  $_POST['txtFacilityName'];
            $txtFacAccNum = $_POST['txtFacAccNum'];
            $txtContactName = $_POST['txtContactName'];
            $txtContactNumber = $_POST['txtContactNumber'];
            $txtContactEmail = $_POST['txtContactEmail'];
            $txtAddress = $_POST['txtAddress'];
            $txtProvince = $_POST['txtProvince'];
            $txtCity = $_POST['txtCity'];
            $txtAddressGeoX = $_POST['txtAddressGeoX'];
            $txtAddressGeoY = $_POST['txtAddressGeoY'];
            $txtNotes = $_POST['txtNotes'];
            $nUpdateID = $_POST['nUpdatedBy'];

            $inArrList = $_POST["arrFacilities"];
            $arrFacilities = json_decode($inArrList,true) ;

            try {
                $query = "CALL spFacilityUpsert(:FacilityID
                            ,:cbType
                            ,:txtFacilityName
                            ,:txtFacAccNum
                            ,:txtContactName
                            ,:txtContactNumber
                            ,:txtContactEmail
                            ,:txtAddress
                            ,:txtProvince
                            ,:txtCity
                            ,:txtAddressGeoX
                            ,:txtAddressGeoY
                            ,:txtNotes
                            ,:nUpdateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':FacilityID', $FacilityID);
                $statement->bindParam(':cbType', $cbType);
                $statement->bindParam(':txtFacilityName', $txtFacilityName);
                $statement->bindParam(':txtFacAccNum', $txtFacAccNum);
                $statement->bindParam(':txtContactName', $txtContactName);
                $statement->bindParam(':txtContactNumber', $txtContactNumber);
                $statement->bindParam(':txtContactEmail', $txtContactEmail);
                $statement->bindParam(':txtAddress', $txtAddress);
                $statement->bindParam(':txtProvince', $txtProvince);
                $statement->bindParam(':txtCity', $txtCity);
                $statement->bindParam(':txtAddressGeoX', $txtAddressGeoX);
                $statement->bindParam(':txtAddressGeoY', $txtAddressGeoY);
                $statement->bindParam(':txtNotes', $txtNotes);
                $statement->bindParam(':nUpdateID', $nUpdateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                $statement->closeCursor();

                if ($rs && is_array($rs) && isset($rs[0]['nRid'])){
                    $nRid = $rs[0]['nRid'];
                    if($nRid != -1){
                        foreach($arrFacilities as $types){
                            $query = "CALL spFacilityItemInsert
                            (:nRid,:facilities)";
                            $data = $db->prepare($query);
                            $data->bindParam(':nRid',$nRid);
                            $data->bindParam(':facilities',$types);
                            $data->execute();
                        }
                    }
                    
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getSupplier")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spSupplierGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }

        }

        else if( $process == "getFacility")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spFacilityGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }

        }

        //===========================================
        //========== Client Management ==============
        //===========================================
                else if( $process == "vehicleUpdate")
        {
            $nRID =  $_POST['RID'];
            $cbMake =  $_POST['cbMake'];
            $cbModel = $_POST['cbModel'];
            $txtRegistration = $_POST['txtRegistration'];
            $txtDateAcquired =  $_POST['txtDateAcquired'];
            $txtVinNumber =  $_POST['txtVinNumber'];
            $txtEngenNum =  $_POST['txtEngenNum'];
            $txtColor = $_POST['txtColor'];
            $cbTransmission =  $_POST['cbTransmission'];
            $cbInsurer =  $_POST['cbInsurer'];
            $txtPolicyNum =  $_POST['txtPolicyNum'];
            $txtKilometers =  $_POST['txtKilometers'];
            $txtRenewalDate = $_POST['txtRenewalDate'];
            $cbVehicleType =  $_POST['cbVehicleType'];
            $cbFuelType =  $_POST['cbFuelType'];
            $txtNotes =  $_POST['txtNotes'];
            $status =  $_POST['status'];
            $cbProject =  $_POST['cbProject'];
            $isActive =  $_POST['isActive'];
            $updateID = $_POST['updateID'];

            try {
                $query = "CALL spVehicleUpsert(:nRID
                            ,:cbMake,:cbModel,:txtRegistration
                            ,:txtDateAcquired,:txtVinNumber,:txtEngenNum
                            ,:txtColor,:cbTransmission,:cbInsurer,:txtPolicyNum
                            ,:txtKilometers,:txtRenewalDate,:cbVehicleType
                            ,:cbFuelType,:txtNotes,:status,:cbProject
                            ,:isActive,:updateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':cbMake', $cbMake);
                $statement->bindParam(':cbModel', $cbModel);
                $statement->bindParam(':txtRegistration', $txtRegistration);
                $statement->bindParam(':txtDateAcquired', $txtDateAcquired);
                $statement->bindParam(':txtVinNumber', $txtVinNumber);
                $statement->bindParam(':txtEngenNum', $txtEngenNum);
                $statement->bindParam(':txtColor', $txtColor);
                $statement->bindParam(':cbTransmission', $cbTransmission);
                $statement->bindParam(':cbInsurer', $cbInsurer);
                $statement->bindParam(':txtPolicyNum', $txtPolicyNum);
                $statement->bindParam(':txtKilometers', $txtKilometers);
                $statement->bindParam(':txtRenewalDate', $txtRenewalDate);
                $statement->bindParam(':cbVehicleType', $cbVehicleType);
                $statement->bindParam(':cbFuelType', $cbFuelType);
                $statement->bindParam(':txtNotes', $txtNotes);
                $statement->bindParam(':status', $status);
                $statement->bindParam(':cbProject', $cbProject);
                $statement->bindParam(':isActive', $isActive);
                $statement->bindParam(':updateID', $updateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }


        }

        else if( $process == "getVehicle")
        {
            $inID = $_POST["inID"];
            $updateID = $_POST["updateID"];
            $query = "CALL spVehicleGet('$inID','$updateID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }

        }

        else if( $process == "getVehicleDriver")
        {
            $inID = $_POST["inID"];
            $query = "CALL spVehicleGetDriver('$inID')";
            $data = $db->query($query);
            $return = array();
            foreach($data as $row){
                $return[] = $row;
            }

        }

        else if( $process == "vehicleDriverUpdate")
        {
            $nRID =  $_POST['RID'];
            $nVehicleID =  $_POST['nVehicleID'];
            $nDriverID = $_POST['nDriverID'];
            $strNotes = $_POST['strNotes'];
            $bStatus = $_POST['bStatus'];
            $updateID = $_POST['updateID'];

            try {
                $query = "CALL spVehicleDriver(
                            :nRID
                            ,:nVehicleID,:nDriverID,:strNotes
                            ,:bStatus,:updateID)";
                $statement = $db->prepare($query);
                $statement->bindParam(':nRID', $nRID);
                $statement->bindParam(':nVehicleID', $nVehicleID);
                $statement->bindParam(':nDriverID', $nDriverID);
                $statement->bindParam(':strNotes', $strNotes);
                $statement->bindParam(':bStatus', $bStatus);
                $statement->bindParam(':updateID', $updateID);
                $statement->execute();
                $rs = $statement->fetchAll(PDO::FETCH_ASSOC);
                if ($rs){
                    $return[] = $rs[0];

                }else{
                    $return[] = response(0);
                }
            } catch (Exception $e) {
                $return[] = responceException($e->getMessage());
            }

        }

        else if( $process == "getDistance")
        {
            $Origin = $_POST["Origin"];
            $Destination = $_POST["Destination"];
            $return[] = getDistance($Origin,$Destination);

        }

		else if( $process == "updateFuel")
		{
			$nRID =  $_POST['RID'];
			$nVehicleID =  $_POST['nVehicleID'];
			$nSupplierID = $_POST['nSupplierID'];
			$nDriverID = $_POST['nDriverID'];
			$nFuelAmnt = $_POST['nFuelAmnt'];
			$dFuelDate = $_POST['dFuelDate'];
			$strNotes = $_POST['strNotes'];
			$updateID = $_POST['updateID'];

			try {
				$query = "CALL spVehicleFuelUpsert(
						:nRID,:nVehicleID
						,:nSupplierID,:nDriverID,:nFuelAmnt
						,:dFuelDate,:strNotes,:updateID)";
				$statement = $db->prepare($query);
				$statement->bindParam(':nRID', $nRID);
				$statement->bindParam(':nVehicleID', $nVehicleID);
				$statement->bindParam(':nSupplierID', $nSupplierID);
				$statement->bindParam(':nDriverID', $nDriverID);
				$statement->bindParam(':nFuelAmnt', $nFuelAmnt);
				$statement->bindParam(':dFuelDate', $dFuelDate);
				$statement->bindParam(':strNotes', $strNotes);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();
				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);
				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

		else if( $process == "getVehicleFuel")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetFuel('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();
			foreach($data as $row){
				$return[] = $row;
			}

		}

		
		else if( $process == "DriverRecordUpdate")
		{
			$nDriverID =  $_POST['nDriverID'];
			$nLicenceID =  $_POST['nLicenceID'];
			$dLicenseRenewal = $_POST['dLicenseRenewal'];
			$strNotes = $_POST['strNotes'];
			$bStatus = $_POST['bStatus'];
			$updateID = $_POST['updateID'];

			try {
				$query = "CALL spVehicleDriverUpsert(
						:nDriverID,:nLicenceID
						,:dLicenseRenewal,:strNotes
						,:bStatus,:updateID)";
				$statement = $db->prepare($query);
				$statement->bindParam(':nDriverID', $nDriverID);
				$statement->bindParam(':nLicenceID', $nLicenceID);
				$statement->bindParam(':dLicenseRenewal', $dLicenseRenewal);
				$statement->bindParam(':strNotes', $strNotes);
				$statement->bindParam(':bStatus', $bStatus);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();
				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);
				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

		else if( $process == "vehicleIncidentUpdate")
		{
			$nRID =  $_POST['nRID'];
			$nVehicleID =  $_POST['nVehicleID'];
			$cbIncidentDriver = $_POST['cbIncidentDriver'];
			$txtIncidentDate =  $_POST['txtIncidentDate'];
			$txtIncidentTime = $_POST['txtIncidentTime'];
			$cbIncidentType =  $_POST['cbIncidentType'];
			$txtIncidentLocation = $_POST['txtIncidentLocation'];
			$txtIncidentDescription = $_POST['txtIncidentDescription'];
			$txtDamageDetails = $_POST['txtDamageDetails'];
			$chkInjuries = $_POST['chkInjuries'];
			$txtInjuryDetails = $_POST['txtInjuryDetails'];
			$chkThirdPartyInvolved = $_POST['chkThirdPartyInvolved'];
			$txtThirdPartyDetails = $_POST['txtThirdPartyDetails'];
			$chkPoliceReportFiled = $_POST['chkPoliceReportFiled'];
			$txtPoliceReportNumber = $_POST['txtPoliceReportNumber'];
			$chkInsuranceClaimFiled = $_POST['chkInsuranceClaimFiled'];
			$txtClaimNumber = $_POST['txtClaimNumber'];
			$txtRepairCost = $_POST['txtRepairCost'];
			$txtDowntime = $_POST['txtDowntime'];
			$cbIncidentStatus = $_POST['cbIncidentStatus'];
			$txtNotes = $_POST['txtNotes'];
			$updateID = $_POST['updateID'];

			try {
				$query = "CALL spVehicleIncidentUpsert(
						:nRID,:nVehicleID
						,:cbIncidentDriver,:txtIncidentDate
						,:txtIncidentTime,:cbIncidentType
						,:txtIncidentLocation,:txtIncidentDescription
						,:txtDamageDetails,:chkInjuries
						,:txtInjuryDetails,:chkThirdPartyInvolved
						,:txtThirdPartyDetails,:chkPoliceReportFiled
						,:txtPoliceReportNumber,:chkInsuranceClaimFiled
						,:txtClaimNumber,:txtRepairCost,:txtDowntime
						,:cbIncidentStatus,:txtNotes,:updateID)";
				$statement = $db->prepare($query);
				$statement->bindParam(':nRID', $nRID);
				$statement->bindParam(':nVehicleID', $nVehicleID);
				$statement->bindParam(':cbIncidentDriver', $cbIncidentDriver);
				$statement->bindParam(':txtIncidentDate', $txtIncidentDate);
				$statement->bindParam(':txtIncidentTime', $txtIncidentTime);
				$statement->bindParam(':cbIncidentType', $cbIncidentType);
				$statement->bindParam(':txtIncidentLocation', $txtIncidentLocation);
				$statement->bindParam(':txtIncidentDescription', $txtIncidentDescription);
				$statement->bindParam(':txtDamageDetails', $txtDamageDetails);
				$statement->bindParam(':chkInjuries', $chkInjuries);
				$statement->bindParam(':txtInjuryDetails', $txtInjuryDetails);
				$statement->bindParam(':chkThirdPartyInvolved', $chkThirdPartyInvolved);
				$statement->bindParam(':txtThirdPartyDetails', $txtThirdPartyDetails);
				$statement->bindParam(':chkPoliceReportFiled', $chkPoliceReportFiled);
				$statement->bindParam(':txtPoliceReportNumber', $txtPoliceReportNumber);
				$statement->bindParam(':chkInsuranceClaimFiled', $chkInsuranceClaimFiled);
				$statement->bindParam(':txtClaimNumber', $txtClaimNumber);
				$statement->bindParam(':txtRepairCost', $txtRepairCost);
				$statement->bindParam(':txtDowntime', $txtDowntime);
				$statement->bindParam(':cbIncidentStatus', $cbIncidentStatus);
				$statement->bindParam(':txtNotes', $txtNotes);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();
				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);

				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

		else if( $process == "getVehicleIncident")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetIncident('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();
			foreach($data as $row){
				$return[] = $row;
			}

		}

		else if( $process == "vehicleServiceUpdate")
		{
			$nRID =  $_POST['nRID'];
			$nVehicleID =  $_POST['nVehicleID'];
			$nServicetype = $_POST['nServicetype'];
			$strServicedBy = $_POST['strServicedBy'];
			$dServiceDate = $_POST['dServiceDate'];
			$strServiceCost = $_POST['strServiceCost'];
			$strServiceKilos = $_POST['strServiceKilos'];
			$dNextService = $_POST['dNextService'];
			$strNotes = $_POST['strNotes'];
			$updateID = $_POST['updateID'];


			try {
				$query = "CALL spVehicleServiceUpsert(
						:nRID,:nVehicleID
						,:nServicetype,:strServicedBy
						,:dServiceDate,:strServiceCost
						,:strServiceKilos,:dNextService
						,:strNotes,:updateID)";
				$statement = $db->prepare($query);
				$statement->bindParam(':nRID', $nRID);
				$statement->bindParam(':nVehicleID', $nVehicleID);
				$statement->bindParam(':nServicetype', $nServicetype);
				$statement->bindParam(':strServicedBy', $strServicedBy);
				$statement->bindParam(':dServiceDate', $dServiceDate);
				$statement->bindParam(':strServiceCost', $strServiceCost);
				$statement->bindParam(':strServiceKilos', $strServiceKilos);
				$statement->bindParam(':dNextService', $dNextService);
				$statement->bindParam(':strNotes', $strNotes);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();
				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);

				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

		else if( $process == "getVehicleService")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetService('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();
			foreach($data as $row){
				$return[] = $row;
			}

		}

		else if( $process == "uploadExpense")
		{
			$nRID = trim($_POST["nRID"]);
			$nVehicleID = trim($_POST["nVehicleID"]);
			$inCategoryID = trim($_POST["inCategoryID"]);
			$nDriverID = trim($_POST["nDriverID"]);
			$nCost = trim($_POST["nCost"]);
			$strExpenseDate = trim($_POST["strExpenseDate"]);
			$strExpenseNotes = trim($_POST["strExpenseNotes"]);
			$updateID = trim($_POST["updateID"]);

			$filename = "none";
			$newfilename = "none";

			// Check if file was uploaded
			if(isset($_FILES['file']) && is_array($_FILES) && is_uploaded_file($_FILES['file']['tmp_name'])) {
				
				// Check file type and size
				$allowedTypes = [
					"image/gif", "image/jpeg", "image/jpg", "image/pjpeg",
					"image/x-png", "image/png", "application/pdf", "application/csv",
					"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
					"application/vnd.ms-excel", "application/msword",
					"application/vnd.openxmlformats-officedocument.wordprocessingml.document"
				];

				if(!in_array($_FILES["file"]["type"], $allowedTypes) || 
					$_FILES["file"]["size"] >= 100000000) {
					$return[] = [
						"flag" => false,
						"title" => "Invalid file",
						"type" => "warning", 
						"msg" => "File must be less than 10MB. Note only picture, MS Word and Excel files are allowed"
					];
					return;
				}

				// Process file upload
				$sourcePath = $_FILES['file']['tmp_name'];
				$filename = $_FILES["file"]["name"];
				$extension = pathinfo($filename, PATHINFO_EXTENSION);
				$newfilename = uniqid() . "." . $extension;
				$targetPath = "../plugin/" . $newfilename;

				if(!move_uploaded_file($sourcePath, $targetPath)) {
					$return[] = response(0);
					return;
				}
			}

			try {
				$query = "CALL spVehicleExpenseUpsert(
					:nRID,:nVehicleID,:inCategoryID,
					:nDriverID,:nCost,:strExpenseDate,
					:filename,:newfilename,
					:strExpenseNotes,
					:updateID)";
				$statement = $db->prepare($query);
				$statement->bindParam(':nRID', $nRID);
				$statement->bindParam(':nVehicleID', $nVehicleID);
				$statement->bindParam(':inCategoryID', $inCategoryID);
				$statement->bindParam(':nDriverID', $nDriverID);
				$statement->bindParam(':nCost', $nCost);
				$statement->bindParam(':strExpenseDate', $strExpenseDate);
				$statement->bindParam(':filename', $filename);
				$statement->bindParam(':newfilename', $newfilename);
				$statement->bindParam(':strExpenseNotes', $strExpenseNotes);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();

				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);
				$return[] = $rs ? $rs[0] : response(0);

			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}
		}

		else if( $process == "getVehicleExpense")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetExpense('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();

			foreach($data as $row){
				$return[] = $row;
			}

		}

		else if( $process == "updateKilometer")
		{
			$nRID =  $_POST['nRID'];
			$nVehicleID =  $_POST['nVehicleID'];
			$nKilometers = $_POST['nKilometers'];
			$dKilometersDate = $_POST['dKilometersDate'];
			$strNotes = $_POST['strNotes'];
			$updateID = $_POST['updateID'];



			try {
				$query = "CALL spVehicleKilosUpsert(
						:nRID,:nVehicleID
						,:nKilometers,:dKilometersDate
						,:strNotes,:updateID)";

				$statement = $db->prepare($query);
				$statement->bindParam(':nRID', $nRID);
				$statement->bindParam(':nVehicleID', $nVehicleID);
				$statement->bindParam(':nKilometers', $nKilometers);
				$statement->bindParam(':dKilometersDate', $dKilometersDate);
				$statement->bindParam(':strNotes', $strNotes);
				$statement->bindParam(':updateID', $updateID);
				$statement->execute();

				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);

				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

		else if( $process == "getVehicleKilos")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetKilos('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();


			foreach($data as $row){
				$return[] = $row;
			}

		}
		
		else if( $process == "getVehicleParcels")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$nType = $_POST["nType"];
			$query = "CALL spParcelTransGet('$inID','$updateID','$nType')";
			$data = $db->query($query);
			$return = array();


			foreach($data as $row){
				$return[] = $row;
			}

		}

        else if( $process == "updateBooking")
		{
			$nBookingID =  $_POST['nBookingID'];
			$nVehicle =  $_POST['nVehicle'];
			$nContact =  $_POST['nContact'];
			$strEmail =  $_POST['strEmail'];
			$strClient =  $_POST['strClient'];
			$strDeparture = $_POST['strDeparture'];
			$strDestination = $_POST['strDestination'];
			$strReason = $_POST['strReason'];
			$nUpdateBy = $_POST['nUpdateBy'];



			try {
				$query = "CALL spVehicleBookingUpsert(
						:nBookingID,:nVehicle
						,:strClient,:strDeparture
						,:strDestination,:strReason
                        ,:nUpdateBy,:nContact,:strEmail)";

				$statement = $db->prepare($query);
				$statement->bindParam(':nBookingID', $nBookingID);
				$statement->bindParam(':nVehicle', $nVehicle);
				$statement->bindParam(':strClient', $strClient);
				$statement->bindParam(':nContact', $nContact);
				$statement->bindParam(':strEmail', $strEmail);
				$statement->bindParam(':strDeparture', $strDeparture);
				$statement->bindParam(':strDestination', $strDestination);
				$statement->bindParam(':strReason', $strReason);
				$statement->bindParam(':nUpdateBy', $nUpdateBy);
				$statement->execute();

				$rs = $statement->fetchAll(PDO::FETCH_ASSOC);

				if ($rs){
					$return[] = $rs[0];

				}else{
					$return[] = response(0);
				}
			} catch (Exception $e) {
				$return[] = responceException($e->getMessage());
			}

		}

        else if( $process == "getAllVehicleBooking")
		{
			$inID = $_POST["inID"];
			$updateID = $_POST["updateID"];
			$query = "CALL spVehicleGetBooking('$inID','$updateID')";
			$data = $db->query($query);
			$return = array();


			foreach($data as $row){
				$return[] = $row;
			}

		}
    }
    
    echo json_encode($return);
 