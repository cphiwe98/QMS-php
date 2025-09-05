<?php

# Include the database credentials
require_once('db.config.php');

# Connect to server
try {
    $db = new PDO($dsn,$GblDbUser,$GblDbPwd,array(PDO::ATTR_EMULATE_PREPARES=>false,PDO::MYSQL_ATTR_USE_BUFFERED_QUERY=>true,PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC));
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    //echo ("Connected");
}
catch (PDOException $e) {
    $error_message =  $e->getMessage();
    print "<p> An Error occured while connecting to the database : $error_message </p>";
    die();
}
