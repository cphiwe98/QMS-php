// Common parcel variable and functions

const nStatusCollected = 349;



function loadParcelPOD(inID,nUserID) {
    let data = {
        process: "getParcelPOD",
        nParcelID: inID,
        updateID: nUserID,
    };
    $.ajax({
        type:"POST",
        url:"app_data/service.php",
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: onSuccessLoadParcelPOD,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessLoadParcelPOD(data) {

    console.log(data);
    let item = data[0];
    $("#lblDeliveryDate").html(item.DateCaptured);
    $("#lblDeliveryPIN").html(item.Pin);
    $("#lblDriver").html(item.UserName);
    $("#lblRcpName").html(item.strRecipient);
    $("#lblNotes").html(item.Notes);

    createImageSignature(item.Signature,"divSignature");
    $("#mdlViewPOD").modal({
        backdrop: 'static',  // Prevents closing when clicking outside the modal
        keyboard: false      // Prevents closing when pressing the Escape key
    }).modal('show');  
    
}
    
function createImageSignature(base64String, containerId) {
    // Create an image element
    var img = $('<img />', {
        src: base64String,
        alt: 'Generated Image',
        width: 400, // Optional: You can specify the width and height
        height: 200 // Optional: Adjust as needed
    });

    // Append the image to the container
    $('#' + containerId).append(img);
}