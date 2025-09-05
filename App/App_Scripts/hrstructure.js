let inID;
let DTRoles;

$(document).ready(function(e) {
    checkSession(); 

    setPage();




});

//==================================================|
//-------------- Setup Function --------------------|
//==================================================|
let arrMemeberData = new Array();
   
function setPage() {
    onLoadStructureChart()
}
function onLoadStructureChart() {
    Highcharts.chart('container', {
        chart: {
            height: 600,
            inverted: true
        },
    
        title: {
            text: 'Dinarecouriers Chart'
        },
    
        accessibility: {
            point: {
                descriptionFormat: '{add index 1}. {toNode.name}' +
                    '{#if (ne toNode.name toNode.id)}, {toNode.id}{/if}, ' +
                    'reports to {fromNode.id}'
            }
        },
    
        series: [{
            type: 'organization',
            name: 'Dinarecouriers',
            keys: ['from', 'to'],
            data: [
                ['Shareholders', 'Board'],
                ['Board', 'CEO'],
                ['CEO', 'CTO'],
                ['CEO', 'CPO'],
                ['CEO', 'CSO'],
                ['CEO', 'HR'],
                ['CTO', 'Product'],
                ['CTO', 'Web'],
                ['CSO', 'Sales'],
                ['HR', 'Market'],
                ['CSO', 'Market'],
                ['HR', 'Market'],
                ['CTO', 'Market']
            ],
            levels: [{
                level: 0,
                color: 'silver',
                dataLabels: {
                    color: 'black'
                },
                height: 25
            }, {
                level: 1,
                color: 'silver',
                dataLabels: {
                    color: 'black'
                },
                height: 25
            }, {
                level: 2,
                color: '#980104'
            }, {
                level: 4,
                color: '#359154'
            }],
            nodes: [{
                id: 'Shareholders'
            }, {
                id: 'Board'
            }, {
                id: 'CEO',
                title: 'CEO',
                name: 'Atle Sivertsen',
                image: 'https://wp-assets.highcharts.com/www-highcharts-com/blog/wp-content/uploads/2022/06/30081411/image.jpg'
            }, {
                id: 'HR',
                title: 'CFO',
                name: 'Anne Jorunn Fjærestad',
                color: '#007ad0',
                image: 'https://wp-assets.highcharts.com/www-highcharts-com/blog/wp-content/uploads/2020/03/17131210/Dinarecouriers_04045_.jpg'
            }, {
                id: 'CTO',
                title: 'CTO',
                name: 'Christer Vasseng',
                image: 'https://wp-assets.highcharts.com/www-highcharts-com/blog/wp-content/uploads/2020/03/17131120/Dinarecouriers_04074_.jpg'
            }, {
                id: 'CPO',
                title: 'CPO',
                name: 'Torstein Hønsi',
                image: 'https://wp-assets.highcharts.com/www-highcharts-com/blog/wp-content/uploads/2020/03/17131213/Dinarecouriers_03998_.jpg'
            }, {
                id: 'CSO',
                title: 'CSO',
                name: 'Anita Nesse',
                image: 'https://wp-assets.highcharts.com/www-highcharts-com/blog/wp-content/uploads/2020/03/17131156/Dinarecouriers_03834_.jpg'
            }, {
                id: 'Product',
                name: 'Product developers'
            }, {
                id: 'Web',
                name: 'Web devs, sys admin'
            }, {
                id: 'Sales',
                name: 'Sales team'
            }, {
                id: 'Market',
                name: 'Marketing team',
                column: 5
            }],
            colorByPoint: false,
            color: '#007ad0',
            dataLabels: {
                color: 'white'
            },
            borderColor: 'white',
            nodeWidth: 'auto'
        }],
        tooltip: {
            outside: true
        },
        exporting: {
            allowHTML: true,
            sourceWidth: 800,
            sourceHeight: 600
        }
    
    });
}
  

//==================================================|
//------------  Client management ------------------|
//==================================================|
function tblRoles() {
    var arrCols = [
        { "sTitle": "RID","bVisible" : false},
        { "sTitle": "Role Desc" },
        { "sTitle": "Employed" },
        { "sTitle": "Date Created" },
        { "sTitle": "Added By" },
        { "sTitle": "Status" },
        { "sTitle": "Action" }
    ];
    DTRoles = $("#tblRoles").dataTable({
        "autoWidth": false,
        "iDisplayLength": 15,
        "bLengthChange": false,
        "bPaginate": true,
        "bInfo": true,
        "aaData": new Array(),
        "aoColumns": arrCols,
        "aaSorting": [[1, "asc"]]
    });
}

function addBizRole(){
    if( $("#cbRole").val() == '0' ){
        showToast('warning','tr',"Please select position","Role info");
        return;
    }
    let data = {
        process: "addBizRole",
        nRole: $("#cbRole").val(),
        strComments: $("#txtRolesNotes").val(),
        nBizRID: inID,
        nUserID: 0,
        nUpdateID: appUserID
    };
    console.log(data);
    $.ajax({
        type:"POST",
        url:loginURL,
        //contentType:"application/json; charset=utf-7",
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            const { flag, title, msg, type } = data[0];
        if (flag) {
        Swal.fire(title, msg, type);
        $('#mdlRoles').modal('toggle'); 
        } else {
        showToast(type, "tf", msg, title);
        }
        },
        error : OnError
    });
}

function getBizRoles(){
    let data = {
        process: "getBizRole",
        nBizID: inID,
    };
    console.log(data);
    $.ajax({
        type:"POST",
        url:loginURL,
        beforeSend: function () {
            BlockUI();
        },
        dataType: "json",
        data: $.param(data),
        success: onGetBizRolesSuccess,
        error : OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onGetBizRolesSuccess(data) {
    console.log(data)
    if (data && data.length > 0) {
        var arrData = new Array();
        var row;
        for (var i = 0; i < data.length; i++) {
            row = new Array();
            var item = data[i];

            row.push(item.RID);
            row.push(item.Name);
            row.push(item.Employed);
            row.push(item.DateCreated);
            row.push(item.UserName);
            row.push(item.isActive == 1 ? '<span class="badge bg-label-success me-1"> Active </span>' : '<span class="badge bg-label-danger me-1">Disabled</span>');         
            row.push('<button type="button" class="btn btn-success btn-xs" style="margin-left:3px" onclick="viewAccount('+item.PeopleRID+')"><i class="fa fa-eye"></i> View  </button>');           
            if(row.length != 0)
                arrData.push(row);
        }

        DTRoles.fnClearTable();
        if(arrData.length > 0)
        DTRoles.fnAddData(arrData);
    }
    //getBizRoles();
}